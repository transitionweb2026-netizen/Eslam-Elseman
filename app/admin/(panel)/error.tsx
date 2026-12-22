"use client";

import { useAdmin } from "@/components/admin/provider";
import { Empty } from "@/components/admin/ui";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  const { tr } = useAdmin();
  return (
    <Empty title={tr("تعذر تحميل الصفحة", "This page could not be loaded")}>
      <p>{tr("راجع اتصال الإنترنت ثم حاول مرة أخرى. لم يضِع أي محتوى محفوظ.", "Check your connection and try again. Nothing that was saved is lost.")}</p>
      <button type="button" className="adm-btn adm-btn--gold mt-5" onClick={() => reset()}>
        {tr("حاول مرة أخرى", "Try again")}
      </button>
    </Empty>
  );
}
