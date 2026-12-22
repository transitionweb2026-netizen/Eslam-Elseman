"use client";

import { RotateCcw, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, useTransition, type PointerEvent } from "react";
import { Modal } from "@/components/ui/modal";
import { errors } from "@/lib/admin/errors";
import { formatDate, formatSize } from "@/lib/admin/i18n";
import { editPath, mediaCategoryLabels, typeLabel } from "@/lib/admin/labels";
import { deleteMedia, mediaUses, replaceMedia, undoReplacement, updateMedia, type MediaChanges } from "@/lib/admin/media-actions";
import { mediaTypes } from "@/lib/admin/media-rules";
import { mediaCategories, type AdminMedia, type MediaCategory, type MediaUse, type Result } from "@/lib/admin/types";
import { mediaUrl } from "@/lib/cms/media-url";
import { Badge, DemoBadge } from "../ui";
import { useAdmin } from "../provider";
import { MediaLibrary } from "./library";
import { MediaThumb } from "./thumb";
import { uploadFile, UploadError } from "./upload";

/** The media page: the library, and a dialog with everything about one file. */
export function MediaManager() {
  const { tr } = useAdmin();
  const [open, setOpen] = useState<AdminMedia | null>(null);
  const [reload, setReload] = useState(0);
  const titleId = useId();

  return (
    <>
      <MediaLibrary onSelect={setOpen} reload={reload} />
      <Modal open={open !== null} onClose={() => setOpen(null)} labelledBy={titleId} closeLabel={tr("إغلاق", "Close")}>
        {open && (
          <MediaDetails
            key={open.id + open.storage_path}
            media={open}
            titleId={titleId}
            onChange={(media) => {
              setOpen(media);
              setReload((n) => n + 1);
            }}
          />
        )}
      </Modal>
    </>
  );
}

function MediaDetails({ media, titleId, onChange }: { media: AdminMedia; titleId: string; onChange: (media: AdminMedia | null) => void }) {
  const { lang, tr, toast, report, confirm } = useAdmin();
  const [draft, setDraft] = useState({ alt_ar: media.alt_ar, alt_en: media.alt_en, title: media.title ?? "", category: media.category, position: media.position });
  const [uses, setUses] = useState<MediaUse[] | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);
  const dirty = (Object.keys(draft) as (keyof typeof draft)[]).some((key) => draft[key] !== (media[key] ?? ""));

  const run = (work: () => Promise<Result<AdminMedia>>, message: string) =>
    start(async () => {
      const result = await work();
      if (!result.ok) return report(result);
      toast("good", message);
      onChange(result.data);
    });

  const loadUses = async () => {
    const result = await mediaUses(media.id);
    if (!result.ok) {
      report(result);
      return null;
    }
    setUses(result.data);
    return result.data;
  };

  const remove = () =>
    start(async () => {
      const list = await loadUses();
      if (!list) return;
      const live = list.filter((use) => use.scope === "published");
      const yes = await confirm({
        title: list.length ? tr("الملف مستخدم في الموقع", "This file is in use") : tr("حذف الملف نهائياً؟", "Delete this file permanently?"),
        body: (
          <>
            {list.length > 0 && (
              <>
                <p>
                  {live.length
                    ? tr("ظاهر الآن للزوار في هذه الأماكن، وسيختفي منها فوراً:", "Visitors see it in these places now, and it will disappear from them at once:")
                    : tr("مستخدم في مسودات:", "It is used in drafts:")}
                </p>
                <UseList uses={list} />
              </>
            )}
            <p className="mt-2">{tr("لا يمكن التراجع عن الحذف. لو عندك صورة بديلة، «استبدال الملف» أفضل.", "This cannot be undone. If you have another file, “Replace file” is safer.")}</p>
          </>
        ),
        confirm: list.length ? tr("احذفه رغم ذلك", "Delete it anyway") : tr("احذف", "Delete"),
        danger: true,
      });
      if (!yes) return;
      const result = await deleteMedia(media.id, list.length > 0);
      if (!result.ok) return report(result);
      toast("good", tr("تم حذف الملف.", "File deleted."));
      onChange(null);
    });

  const replace = (file: File) =>
    start(async () => {
      if (mediaTypes[file.type]?.kind !== media.kind) return toast("bad", errors.media_kind_mismatch[lang]);
      try {
        setProgress(0);
        const uploaded = await uploadFile(file, { category: media.category, onProgress: setProgress });
        const result = await replaceMedia(media.id, uploaded);
        if (!result.ok) return report(result);
        toast("good", tr("تم الاستبدال في كل الأماكن.", "Replaced everywhere it is used."));
        onChange(result.data);
      } catch (error) {
        toast("bad", errors[error instanceof UploadError ? error.code : "upload_failed"][lang]);
      } finally {
        setProgress(null);
      }
    });

  const focus = (event: PointerEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const percent = (value: number, size: number) => Math.round(Math.min(100, Math.max(0, (value / size) * 100)));
    setDraft((value) => ({ ...value, position: `${percent(event.clientX - box.left, box.width)}% ${percent(event.clientY - box.top, box.height)}%` }));
  };
  const [x, y] = draft.position.split(" ");

  return (
    <div className="grid gap-8 p-5 sm:p-8 lg:grid-cols-2">
      <div>
        {media.kind === "image" ? (
          <>
            <button
              type="button"
              onPointerDown={focus}
              aria-label={tr("حدد أهم نقطة في الصورة", "Choose the most important point of the image")}
              className="relative block w-full cursor-crosshair overflow-hidden bg-ink"
              style={{ aspectRatio: `${media.width ?? 4} / ${media.height ?? 3}` }}
            >
              <MediaThumb media={{ ...media, position: "50% 50%" }} sizes="(min-width: 64rem) 34rem, 92vw" />
              <span aria-hidden className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-lemon shadow-[0_0_0_2px_#15120d]" style={{ left: x, top: y }} />
            </button>
            <p className="mt-2 text-sm text-stone">
              {tr("اضغط على أهم نقطة في الصورة، فتبقى ظاهرة عند قصها.", "Press the most important point: it stays visible when the image is cropped.")}
            </p>
          </>
        ) : media.kind === "video" ? (
          <video src={mediaUrl(media.storage_path)} controls preload="metadata" className="max-h-[60vh] w-full bg-black" />
        ) : (
          <a href={mediaUrl(media.storage_path)} target="_blank" rel="noopener" className="adm-btn adm-btn--line">
            {tr("افتح الملف", "Open the file")}
          </a>
        )}
        <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-sm">
          <dt className="text-stone">{tr("اسم الملف", "File name")}</dt>
          <dd dir="ltr" className="truncate text-start">{media.file_name}</dd>
          <dt className="text-stone">{tr("الحجم", "Size")}</dt>
          <dd>
            {formatSize(media.size_bytes)}
            {media.width && media.height ? <span dir="ltr"> · {media.width}×{media.height}</span> : null}
          </dd>
          <dt className="text-stone">{tr("تاريخ الرفع", "Uploaded")}</dt>
          <dd>{formatDate(lang, media.created_at)}</dd>
          {media.credit_license && (
            <>
              <dt className="text-stone">{tr("الرخصة", "Licence")}</dt>
              <dd dir="auto">{[media.credit_creator, media.credit_license].filter(Boolean).join(" · ")}</dd>
            </>
          )}
        </dl>
      </div>

      <div>
        <h2 id={titleId} className="flex flex-wrap items-center gap-2 pe-12 text-xl font-bold">
          {tr("تفاصيل الملف", "File details")}
          {media.is_demo && <DemoBadge lang={lang} />}
        </h2>
        <p className="mt-1 text-sm text-stone">{tr("التعديل هنا يظهر على الموقع فور الحفظ.", "Changes here are live as soon as you save.")}</p>
        <div className="mt-5 space-y-4">
          {media.kind === "image" && (
            <>
              <Text label={tr("الوصف البديل بالعربية", "Arabic alternative text")} dir="rtl" value={draft.alt_ar} onChange={(alt_ar) => setDraft({ ...draft, alt_ar })} />
              <Text label={tr("الوصف البديل بالإنجليزية", "English alternative text")} dir="ltr" value={draft.alt_en} onChange={(alt_en) => setDraft({ ...draft, alt_en })} />
              <p className="-mt-2 text-sm text-stone">{tr("صِف ما في الصورة لمن لا يراها. اتركه فارغاً لو الصورة للزينة فقط.", "Describe the image for people who cannot see it. Leave empty if it is only decoration.")}</p>
            </>
          )}
          <Text label={tr("عنوان داخلي (اختياري)", "Internal title (optional)")} dir="auto" value={draft.title} onChange={(title) => setDraft({ ...draft, title })} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{tr("التصنيف", "Category")}</span>
            <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value as MediaCategory })} className="adm-input">
              {mediaCategories.map((value) => (
                <option key={value} value={value}>
                  {mediaCategoryLabels[value][lang]}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={!dirty || busy}
            className="adm-btn adm-btn--gold"
            onClick={() => run(() => updateMedia(media.id, draft as MediaChanges), tr("تم حفظ بيانات الملف.", "File details saved."))}
          >
            {tr("احفظ", "Save")}
          </button>
        </div>

        <div className="mt-8 border-t border-ink/10 pt-6">
          <h3 className="font-bold">{tr("أماكن الاستخدام", "Where it is used")}</h3>
          {uses === null ? (
            <button type="button" className="adm-btn adm-btn--line adm-btn--sm mt-3" onClick={() => void loadUses()}>
              {tr("اعرض الأماكن", "Show the places")}
            </button>
          ) : uses.length ? (
            <UseList uses={uses} />
          ) : (
            <p className="mt-2 text-stone">{tr("غير مستخدم في أي مكان.", "Not used anywhere.")}</p>
          )}
        </div>

        <div className="mt-8 flex flex-wrap gap-2.5 border-t border-ink/10 pt-6">
          <input
            ref={input}
            type="file"
            hidden
            accept={Object.entries(mediaTypes).filter(([, type]) => type.kind === media.kind).map(([mime]) => mime).join(",")}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) replace(file);
            }}
          />
          <button type="button" disabled={busy} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => input.current?.click()}>
            <Upload aria-hidden className="size-4" />
            {progress === null ? tr("استبدال الملف", "Replace file") : `${progress}%`}
          </button>
          {media.previous && (
            <button
              type="button"
              disabled={busy}
              title={media.previous.file_name}
              className="adm-btn adm-btn--line adm-btn--sm"
              onClick={() => run(() => undoReplacement(media.id), tr("رجع الملف السابق.", "The previous file is back."))}
            >
              <RotateCcw aria-hidden className="size-4" />
              {tr("رجوع للملف السابق", "Back to the previous file")}
            </button>
          )}
          <button type="button" disabled={busy} className="adm-btn adm-btn--danger adm-btn--sm" onClick={remove}>
            <Trash2 aria-hidden className="size-4" />
            {tr("حذف", "Delete")}
          </button>
        </div>
      </div>
    </div>
  );
}

function Text({ label, value, onChange, dir }: { label: string; value: string; onChange: (value: string) => void; dir: "rtl" | "ltr" | "auto" }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      <input dir={dir} value={value} maxLength={300} onChange={(event) => onChange(event.target.value)} className="adm-input" />
    </label>
  );
}

function UseList({ uses }: { uses: MediaUse[] }) {
  const { lang, tr } = useAdmin();
  return (
    <ul className="mt-3 max-h-60 space-y-1.5 overflow-y-auto text-sm">
      {uses.map((use) => (
        <li key={use.scope + use.source_type + use.source_id} className="flex flex-wrap items-center gap-2">
          <Badge tone={use.scope === "published" ? "green" : "gray"}>{use.scope === "published" ? tr("على الموقع", "Live") : tr("مسودة", "Draft")}</Badge>
          <Link href={editPath(use.source_type, use.source_id)} className="underline decoration-gold/50 underline-offset-4 hover:decoration-gold">
            {typeLabel(use.source_type, lang)}
            {use.label && `: ${use.label}`}
          </Link>
        </li>
      ))}
    </ul>
  );
}
