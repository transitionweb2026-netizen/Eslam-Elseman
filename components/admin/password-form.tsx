"use client";

import { useState, type FormEvent } from "react";
import { changePassword } from "@/lib/admin/actions";
import { useAdmin } from "./provider";

export function PasswordForm() {
  const { tr, toast, report } = useAdmin();
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const next = String(data.get("next"));
    if (next !== String(data.get("again"))) return toast("bad", tr("كلمتا المرور الجديدتان غير متطابقتين.", "The two new passwords do not match."));
    setBusy(true);
    const result = await changePassword(String(data.get("current")), next).catch(() => ({ ok: false, error: "failed" }) as const);
    setBusy(false);
    if (!result.ok) return report(result);
    form.reset();
    toast("good", tr("تم تغيير كلمة المرور.", "Password changed."));
  }
  const field = (name: string, label: string, autoComplete: string, minLength?: number) => (
    <label className="block">
      <span className="mb-1.5 block font-medium">{label}</span>
      <input name={name} type="password" required minLength={minLength} maxLength={200} autoComplete={autoComplete} dir="ltr" className="adm-input" />
    </label>
  );
  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-5">
      {field("current", tr("كلمة المرور الحالية", "Current password"), "current-password")}
      {field("next", tr("كلمة المرور الجديدة (12 حرفاً على الأقل)", "New password (at least 12 characters)"), "new-password", 12)}
      {field("again", tr("اكتب الجديدة مرة أخرى", "Repeat the new password"), "new-password", 12)}
      <button type="submit" disabled={busy} className="adm-btn adm-btn--gold">
        {busy ? tr("جارٍ التغيير…", "Changing…") : tr("غيّر كلمة المرور", "Change password")}
      </button>
    </form>
  );
}
