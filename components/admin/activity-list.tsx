"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { restoreRevision } from "@/lib/admin/actions";
import { formatDate } from "@/lib/admin/i18n";
import { actionLabels, editPath, typeLabel } from "@/lib/admin/labels";
import type { Revision } from "@/lib/admin/types";
import { useAdmin } from "./provider";
import { Badge, Empty } from "./ui";

const tone = { create: "green", update: "gray", reorder: "gray", publish: "gold", unpublish: "gray", delete: "red", restore: "green" } as const;

/** Who changed what, with the option to bring a saved version back as a draft. */
export function ActivityList({ revisions }: { revisions: Revision[] }) {
  const { lang, tr, pick, toast, report, confirm } = useAdmin();
  const router = useRouter();
  const [busy, start] = useTransition();

  const restore = async (entry: Revision) => {
    const yes = await confirm({
      title: tr("استرجاع هذه النسخة؟", "Restore this version?"),
      body: tr(
        "ترجع كمسودة مكان المسودة الحالية، ولا يتغير الموقع قبل النشر. النسخة الحالية تبقى في السجل.",
        "It replaces the current draft; the site does not change until you publish. The current version stays in the history.",
      ),
      confirm: tr("استرجع", "Restore"),
    });
    if (!yes) return;
    start(async () => {
      const result = await restoreRevision(entry.id);
      if (!result.ok) return report(result);
      toast("good", tr("تم الاسترجاع كمسودة.", "Restored as a draft."));
      router.push(editPath(entry.entity_type, entry.entity_id));
    });
  };

  if (revisions.length === 0) return <Empty title={tr("لا توجد تعديلات", "No changes yet")} />;
  return (
    <ul className="adm-card divide-y divide-ink/10">
      {revisions.map((entry) => (
        <li key={entry.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5">
          <span className="w-24 flex-none">
            <Badge tone={tone[entry.action]}>{pick(actionLabels[entry.action])}</Badge>
          </span>
          <span className="min-w-0 grow basis-52">
            <span className="block truncate font-medium" dir="auto">
              {typeLabel(entry.entity_type, lang)}
              {entry.label && `: ${entry.label}`}
            </span>
            <span className="block text-sm text-stone">
              {entry.actor_name} · {formatDate(lang, entry.created_at)}
            </span>
          </span>
          {entry.action !== "delete" && (
            <Link href={editPath(entry.entity_type, entry.entity_id)} className="adm-btn adm-btn--plain adm-btn--sm">
              {tr("افتح", "Open")}
            </Link>
          )}
          {entry.can_restore && (
            <button type="button" disabled={busy} className="adm-btn adm-btn--line adm-btn--sm" onClick={() => void restore(entry)}>
              <RotateCcw aria-hidden className="size-4" />
              {tr("استرجع", "Restore")}
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
