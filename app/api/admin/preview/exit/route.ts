import { draftMode } from "next/headers";
import type { NextRequest } from "next/server";

/** Ends the preview and returns to the same page as visitors see it. */
export async function POST(request: NextRequest) {
  (await draftMode()).disable();
  const referer = request.headers.get("referer");
  let path = "/";
  if (referer) {
    const url = new URL(referer);
    if (url.host === request.headers.get("host")) path = url.pathname;
  }
  return new Response(null, { status: 303, headers: { Location: encodeURI(decodeURI(path)) } });
}
