import { MEDIA_BUCKET } from "./records";

/** Public address of a file in Supabase Storage. */
export const mediaUrl = (path: string) =>
  `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/${MEDIA_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;

/** One charcoal pixel, for images uploaded without a preview. */
export const fallbackBlur = "data:image/gif;base64,R0lGODlhAQABAPAAAB4aEwAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw==";
