import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";

/**
 * Opens a website page with drafts visible. The cookie set here is not enough on its
 * own: lib/cms/source.ts reads drafts only with an administrator's session.
 */
export async function GET(request: NextRequest) {
  if (!(await getAdminSession())) return Response.json({ error: "not_authorized" }, { status: 401 });
  const path = request.nextUrl.searchParams.get("path") ?? "";
  // Pages of this website only, never another address.
  if (!/^\/(ar|en)(\/[^/\\?#]+)*(#[\w-]+)?$/.test(path) || path.includes("..")) return Response.json({ error: "invalid" }, { status: 400 });
  (await draftMode()).enable();
  redirect(path);
}
