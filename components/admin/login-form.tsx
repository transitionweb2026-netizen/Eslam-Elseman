"use client";

import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { login, type LoginState } from "@/lib/admin/actions";
import type { Lang } from "@/lib/admin/i18n";

const texts = {
  ar: {
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    show: "إظهار كلمة المرور",
    submit: "دخول",
    sending: "جارٍ الدخول…",
    wrong: "البريد أو كلمة المرور غير صحيحة، أو الحساب لا يملك صلاحية.",
    limited: "محاولات كثيرة. انتظر دقائق ثم حاول مرة أخرى.",
    setup: "قاعدة البيانات غير متصلة بعد.",
  },
  en: {
    email: "Email",
    password: "Password",
    show: "Show password",
    submit: "Sign in",
    sending: "Signing in…",
    wrong: "Wrong email or password, or this account has no access.",
    limited: "Too many attempts. Wait a few minutes and try again.",
    setup: "The database is not connected yet.",
  },
};

export function LoginForm({ lang, next }: { lang: Lang; next: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, { error: null });
  const [visible, setVisible] = useState(false);
  const t = texts[lang];

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">{t.email}</span>
        <input name="email" type="email" required autoComplete="username" dir="ltr" className="adm-input" />
      </label>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
          {t.password}
        </label>
        <div className="relative" dir="ltr">
          <input id="password" name="password" type={visible ? "text" : "password"} required autoComplete="current-password" className="adm-input pr-12" />
          <button type="button" aria-label={t.show} aria-pressed={visible} className="adm-icon absolute top-0.5 right-0.5" onClick={() => setVisible(!visible)}>
            {visible ? <EyeOff aria-hidden className="size-4.5" /> : <Eye aria-hidden className="size-4.5" />}
          </button>
        </div>
      </div>
      <p role="alert" className="min-h-6 text-sm font-medium text-[#a3301a]">
        {state.error && !pending ? t[state.error] : ""}
      </p>
      <button type="submit" disabled={pending} className="adm-btn adm-btn--gold w-full">
        {pending ? t.sending : t.submit}
      </button>
    </form>
  );
}
