import Link from "next/link";
import { Empty } from "@/components/admin/ui";
import { getLang } from "@/lib/admin/lang";

export default async function PanelNotFound() {
  const ar = (await getLang()) === "ar";
  return (
    <Empty title={ar ? "العنصر غير موجود" : "This item does not exist"}>
      <p>{ar ? "ربما حُذف أو تغير رابطه." : "It may have been deleted or moved."}</p>
      <Link href="/admin" className="adm-btn adm-btn--gold mt-5">
        {ar ? "ارجع للنظرة العامة" : "Back to the overview"}
      </Link>
    </Empty>
  );
}
