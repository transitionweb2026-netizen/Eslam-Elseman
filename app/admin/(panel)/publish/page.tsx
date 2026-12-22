import type { Metadata } from "next";
import { PublishCenter } from "@/components/admin/publish-center";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getIndex } from "@/lib/admin/data";
import { getLang } from "@/lib/admin/lang";

export const metadata: Metadata = { title: "النشر | Publishing" };
export const instant = false;

export default async function PublishPage() {
  const { client } = await requireAdmin();
  const [lang, index] = await Promise.all([getLang(), getIndex(client)]);
  const ar = lang === "ar";
  return (
    <>
      <PageTitle
        title={ar ? "النشر" : "Publishing"}
        about={ar ? "كل ما تغيّر ولم يصل للزوار بعد." : "Everything that changed and has not reached visitors yet."}
      />
      <PublishCenter rows={index.filter((row) => row.has_changes)} />
    </>
  );
}
