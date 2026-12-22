import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { getAdminSession } from "@/lib/admin/auth";
import { getLang } from "@/lib/admin/lang";
import { brandImages } from "@/lib/site";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "تسجيل الدخول | Sign in" };
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const [lang, session, { next }] = await Promise.all([getLang(), getAdminSession(), searchParams]);
  if (session) redirect("/admin");
  const ar = lang === "ar";

  return (
    <main className="tone-dark grain grid min-h-dvh place-items-center bg-ink p-4">
      <div className="adm-card adm-card--gold w-full max-w-md p-7 text-ink sm:p-10">
        <Image
          src={brandImages.symbol.src}
          width={brandImages.symbol.width}
          height={brandImages.symbol.height}
          alt=""
          preload
          className="h-20 w-auto"
        />
        <h1 className="mt-6 text-2xl font-bold">{ar ? "لوحة تحكم الموقع" : "Website dashboard"}</h1>
        {isSupabaseConfigured ? (
          <>
            <p className="mt-1 text-stone">{ar ? "الدخول للمسؤولين فقط." : "For administrators only."}</p>
            <LoginForm lang={lang} next={typeof next === "string" ? next : ""} />
          </>
        ) : (
          <div className="mt-4 space-y-3 text-stone">
            <p className="font-semibold text-ink">
              {ar ? "لوحة التحكم جاهزة، وتنتظر ربط قاعدة البيانات." : "The dashboard is ready and waiting for its database."}
            </p>
            <p>
              {ar
                ? "أنشئ مشروع Supabase ثم أضف مفاتيحه في ملف .env.local. الخطوات في docs/supabase-setup.md."
                : "Create a Supabase project and add its keys to .env.local. The steps are in docs/supabase-setup.md."}
            </p>
            <p>{ar ? "الموقع نفسه يعمل الآن بمحتواه الأصلي." : "The website itself is running on its built-in content."}</p>
          </div>
        )}
      </div>
    </main>
  );
}
