"use client";

import { Check, FileText, Film, Search, Upload, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type DragEvent } from "react";
import { listMedia, registerMedia } from "@/lib/admin/media-actions";
import { errors } from "@/lib/admin/errors";
import { formatSize } from "@/lib/admin/i18n";
import { mediaCategoryLabels } from "@/lib/admin/labels";
import { maxBytes, mediaTypes } from "@/lib/admin/media-rules";
import { mediaCategories, type AdminMedia, type MediaCategory } from "@/lib/admin/types";
import { cn } from "@/lib/cn";
import { Empty } from "../ui";
import { useAdmin } from "../provider";
import { MediaThumb } from "./thumb";
import { uploadFile, UploadError } from "./upload";

type Kind = AdminMedia["kind"];
type Job = { id: string; name: string; percent: number; error: string | null; abort: AbortController };

type Props = {
  /** Only this kind can be shown and uploaded (when choosing for a field). */
  only?: Kind;
  /** Category given to new uploads and selected first. */
  category?: MediaCategory;
  selected?: string[];
  onSelect: (media: AdminMedia) => void;
  /** Called with files that were just uploaded. */
  onUploaded?: (media: AdminMedia) => void;
  /** Changing this value reloads the list. */
  reload?: number;
  thumbClass?: string;
};

export function MediaLibrary({ only, category = "general", selected = [], onSelect, onUploaded, reload = 0, thumbClass }: Props) {
  const { lang, tr, report } = useAdmin();
  const [items, setItems] = useState<AdminMedia[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind | "">(only ?? "");
  const [filter, setFilter] = useState<MediaCategory | "">("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const inputId = useId();

  const load = useCallback(
    async (offset: number) => {
      const current = ++request.current;
      setLoading(true);
      const result = await listMedia({ q: query, kind, category: filter, offset });
      // A slower answer to an older question must not replace a newer one.
      if (current !== request.current) return;
      setLoading(false);
      if (!result.ok) return report(result);
      setTotal(result.data.total);
      setItems((list) => (offset ? [...list, ...result.data.items.filter((item) => !list.some((old) => old.id === item.id))] : result.data.items));
    },
    [query, kind, filter, report],
  );
  useEffect(() => {
    const timer = window.setTimeout(() => void load(0), query ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [load, query, reload]);

  const patch = (id: string, change: Partial<Job>) => setJobs((list) => list.map((job) => (job.id === id ? { ...job, ...change } : job)));

  async function addFiles(files: File[]) {
    const queue = files.map((file) => ({ file, job: { id: crypto.randomUUID(), name: file.name, percent: 0, error: null, abort: new AbortController() } as Job }));
    setJobs((list) => [...list, ...queue.map((entry) => entry.job)]);
    // One at a time keeps a slow connection usable and memory low.
    for (const { file, job } of queue) {
      try {
        if (only && mediaTypes[file.type]?.kind !== only) throw new UploadError("media_type");
        const target = filter || category;
        const uploaded = await uploadFile(file, { category: target, signal: job.abort.signal, onProgress: (percent) => patch(job.id, { percent }) });
        const result = await registerMedia(uploaded, { category: target });
        if (!result.ok) throw new UploadError(result.error);
        setJobs((list) => list.filter((entry) => entry.id !== job.id));
        setItems((list) => [result.data, ...list]);
        setTotal((n) => n + 1);
        onUploaded?.(result.data);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") setJobs((list) => list.filter((entry) => entry.id !== job.id));
        else patch(job.id, { error: errors[error instanceof UploadError ? error.code : "upload_failed"][lang] });
      }
    }
  }
  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    void addFiles([...event.dataTransfer.files]);
  };

  const accept = Object.entries(mediaTypes)
    .filter(([, type]) => !only || type.kind === only)
    .map(([mime]) => mime)
    .join(",");

  return (
    <div
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOver(false)}
      onDrop={onDrop}
    >
      <div className={cn("border-2 border-dashed p-5 text-center transition-colors", over ? "border-gold bg-lemon-pale" : "border-ink/20 bg-white/60")}>
        <input
          ref={input}
          id={inputId}
          type="file"
          multiple
          accept={accept}
          className="sr-only"
          onChange={(event) => {
            void addFiles([...(event.target.files ?? [])]);
            event.target.value = "";
          }}
        />
        <label htmlFor={inputId} className="adm-btn adm-btn--gold">
          <Upload aria-hidden className="size-4" />
          {tr("ارفع ملفات", "Upload files")}
        </label>
        <p className="mt-2 text-sm text-stone">
          {tr("أو اسحبها هنا. ", "Or drop them here. ")}
          {only !== "video" && tr(`صور حتى ${formatSize(maxBytes.image)}. `, `Images up to ${formatSize(maxBytes.image)}. `)}
          {only !== "image" && tr(`فيديو MP4 أو WebM أو MOV حتى ${formatSize(maxBytes.video)}.`, `MP4, WebM or MOV video up to ${formatSize(maxBytes.video)}.`)}
        </p>
      </div>

      {jobs.length > 0 && (
        <ul className="mt-3 space-y-2" aria-live="polite">
          {jobs.map((job) => (
            <li key={job.id} className="flex items-center gap-3 bg-white px-3 py-2 text-sm">
              <span className="min-w-0 grow">
                <span className="block truncate font-medium" dir="auto">
                  {job.name}
                </span>
                {job.error ? (
                  <span className="block text-[#a3301a]">{job.error}</span>
                ) : (
                  <progress value={job.percent} max={100} aria-label={tr("تقدم الرفع", "Upload progress")} className="mt-1 h-1.5 w-full accent-gold" />
                )}
              </span>
              <button
                type="button"
                className="adm-icon"
                aria-label={job.error ? tr("إخفاء", "Dismiss") : tr("إلغاء الرفع", "Cancel upload")}
                onClick={() => (job.error ? setJobs((list) => list.filter((entry) => entry.id !== job.id)) : job.abort.abort())}
              >
                <X aria-hidden className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        <label className="relative min-w-52 grow">
          <span className="sr-only">{tr("بحث في الوسائط", "Search media")}</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-3.5 size-4 text-stone" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr("ابحث بالاسم أو الوصف", "Search by name or description")}
            className="adm-input ps-9"
          />
        </label>
        {!only && (
          <select aria-label={tr("النوع", "Type")} value={kind} onChange={(event) => setKind(event.target.value as Kind | "")} className="adm-input !w-auto">
            <option value="">{tr("كل الأنواع", "All types")}</option>
            <option value="image">{tr("صور", "Images")}</option>
            <option value="video">{tr("فيديو", "Videos")}</option>
            <option value="document">{tr("ملفات PDF", "PDF files")}</option>
          </select>
        )}
        <select
          aria-label={tr("التصنيف", "Category")}
          value={filter}
          onChange={(event) => setFilter(event.target.value as MediaCategory | "")}
          className="adm-input !w-auto"
        >
          <option value="">{tr("كل التصنيفات", "All categories")}</option>
          {mediaCategories.map((value) => (
            <option key={value} value={value}>
              {mediaCategoryLabels[value][lang]}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-4 text-sm text-stone" role="status">
        {loading ? tr("جارٍ التحميل…", "Loading…") : tr(`${total} ملف`, `${total} files`)}
      </p>
      {!loading && items.length === 0 ? (
        <div className="mt-3">
          <Empty title={query || filter ? tr("لا توجد نتائج", "Nothing matches") : tr("المكتبة فارغة", "The library is empty")}>
            <p>{query || filter ? tr("جرّب كلمة أخرى أو ألغِ الفلتر.", "Try another word or clear the filter.") : tr("ارفع أول صورة.", "Upload the first image.")}</p>
          </Empty>
        </div>
      ) : (
        <ul className={cn("mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", thumbClass)}>
          {items.map((media) => {
            const isSelected = selected.includes(media.id);
            return (
              <li key={media.id}>
                <button
                  type="button"
                  onClick={() => onSelect(media)}
                  aria-pressed={isSelected}
                  className={cn(
                    "group relative block w-full cursor-pointer border-2 bg-white text-start transition-colors",
                    isSelected ? "border-gold" : "border-transparent hover:border-gold/60",
                  )}
                >
                  <span className="relative block aspect-square overflow-hidden bg-ink">
                    <MediaThumb media={media} sizes="240px" />
                  </span>
                  <span className="flex items-center gap-1.5 px-2 py-1.5 text-xs">
                    {media.kind === "video" && <Film aria-hidden className="size-3.5 flex-none text-gold-deep" />}
                    {media.kind === "document" && <FileText aria-hidden className="size-3.5 flex-none text-gold-deep" />}
                    <span className="truncate" dir="auto">
                      {media.title || media.file_name}
                    </span>
                  </span>
                  {isSelected && (
                    <span className="absolute end-1.5 top-1.5 grid size-6 place-items-center bg-gold">
                      <Check aria-hidden className="size-4" strokeWidth={2.6} />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {items.length < total && !loading && (
        <p className="mt-5 text-center">
          <button type="button" className="adm-btn adm-btn--line" onClick={() => void load(items.length)}>
            {tr("حمّل المزيد", "Load more")}
          </button>
        </p>
      )}
    </div>
  );
}
