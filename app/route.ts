import { NextResponse, type NextRequest } from "next/server";
import { getPublishedSite } from "@/lib/cms/source";

/** The site's address without a language opens the default one (dashboard: Settings > Languages). */
export async function GET(request: NextRequest) {
  const { settings } = await getPublishedSite("ar");
  return NextResponse.redirect(new URL(`/${settings.defaultLocale}`, request.url), 307);
}
