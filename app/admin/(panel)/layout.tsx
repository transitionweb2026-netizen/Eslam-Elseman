import type { ReactNode } from "react";
import { AdminProvider } from "@/components/admin/provider";
import { AdminShell } from "@/components/admin/shell";
import { requireAdmin } from "@/lib/admin/auth";
import { countRows } from "@/lib/admin/data";
import { getLang } from "@/lib/admin/lang";

export const instant = false;

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { admin, client } = await requireAdmin();
  const [lang, bookings, changes] = await Promise.all([
    getLang(),
    countRows(client, "booking_requests", ["status", "new"]),
    client.from("content_index").select("entity_id", { count: "exact", head: true }).eq("status", "published").eq("has_changes", true),
  ]);
  return (
    <AdminProvider lang={lang}>
      <AdminShell name={admin.name} counts={{ bookings, changes: changes.count ?? 0 }}>
        {children}
      </AdminShell>
    </AdminProvider>
  );
}
