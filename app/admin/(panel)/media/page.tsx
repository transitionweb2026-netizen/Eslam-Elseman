import type { Metadata } from "next";
import { MediaManager } from "@/components/admin/media/manager";
import { PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { getLang } from "@/lib/admin/lang";

export const metadata: Metadata = { title: "الوسائط | Media" };
export const instant = false;

export default async function MediaPage() {
  await requireAdmin();
  const ar = (await getLang()) === "ar";
  return (
    <>
      <PageTitle
        title={ar ? "مكتبة الوسائط" : "Media library"}
        about={ar ? "كل صور وفيديوهات الموقع. اضغط على أي ملف لتعديل وصفه أو استبداله." : "Every image and video of the site. Choose a file to describe or replace it."}
      />
      <MediaManager />
    </>
  );
}
