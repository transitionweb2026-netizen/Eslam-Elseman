import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/password-form";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getLang } from "@/lib/admin/lang";

export const metadata: Metadata = { title: "حسابي | My account" };
export const instant = false;

export default async function AccountPage() {
  const { admin } = await requireAdmin();
  const ar = (await getLang()) === "ar";
  return (
    <>
      <PageTitle title={ar ? "حسابي" : "My account"} />
      <div className="max-w-lg space-y-6">
        <dl className="adm-card grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 p-6">
          <dt className="text-stone">{ar ? "الاسم" : "Name"}</dt>
          <dd className="font-medium">{admin.name}</dd>
          <dt className="text-stone">{ar ? "البريد" : "Email"}</dt>
          <dd dir="ltr" className="truncate text-start font-medium">{admin.email}</dd>
        </dl>
        <section className="adm-card p-6">
          <h2 className="mb-5 text-lg font-bold">{ar ? "تغيير كلمة المرور" : "Change password"}</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
}
