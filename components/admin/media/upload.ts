import { Upload } from "tus-js-client";
import { MEDIA_BUCKET } from "@/lib/cms/records";
import { latinSlug } from "@/lib/cms/slug";
import { mediaFolder, mediaTypes, maxBytes } from "@/lib/admin/media-rules";
import type { UploadedFile } from "@/lib/admin/media-actions";
import type { ErrorCode } from "@/lib/admin/errors";
import type { MediaCategory } from "@/lib/admin/types";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";

/**
 * Sends a file straight from the browser to Supabase Storage with the signed-in
 * administrator's session; the storage policies decide whether it is accepted.
 * Small files go in one request, larger ones in resumable 6 MB pieces that carry
 * on after a dropped connection.
 */

const CHUNK = 6 * 1024 * 1024;

export class UploadError extends Error {
  constructor(readonly code: ErrorCode) {
    super(code);
  }
}

/** Problem with a file before it is sent, or null. */
export function fileProblem(file: File, kind?: "image" | "video" | "document"): ErrorCode | null {
  const type = mediaTypes[file.type];
  if (!type || (kind && type.kind !== kind)) return "media_type";
  return file.size > maxBytes[type.kind] ? "media_size" : null;
}

/** Dimensions and, for images, a tiny blurred preview shown while the real one loads. */
async function describe(file: File, kind: string): Promise<Pick<UploadedFile, "width" | "height" | "blur">> {
  const none = { width: null, height: null, blur: null };
  const url = URL.createObjectURL(file);
  try {
    if (kind === "video") {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.muted = true;
      return await new Promise((resolve) => {
        const timer = window.setTimeout(() => resolve(none), 8000);
        const finish = (value: typeof none | { width: number; height: number; blur: null }) => {
          window.clearTimeout(timer);
          resolve(value as typeof none);
        };
        video.onloadedmetadata = () => finish({ width: video.videoWidth, height: video.videoHeight, blur: null });
        video.onerror = () => finish(none);
        video.src = url;
      });
    }
    if (kind !== "image") return none;
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = 12 / Math.max(image.naturalWidth, image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d")?.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { width: image.naturalWidth, height: image.naturalHeight, blur: canvas.toDataURL("image/jpeg", 0.5) };
  } catch {
    // The file says it is an image but the browser cannot open it.
    if (kind === "image") throw new UploadError("media_type");
    return none;
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Options = { category: MediaCategory; onProgress: (percent: number) => void; signal?: AbortSignal };

export async function uploadFile(file: File, { category, onProgress, signal }: Options): Promise<UploadedFile> {
  const problem = fileProblem(file);
  if (problem) throw new UploadError(problem);
  const { kind, extension } = mediaTypes[file.type];
  const details = await describe(file, kind);
  const name = latinSlug(file.name.replace(/\.[^.]+$/, "")).slice(0, 60).replace(/-+$/, "") || "file";
  const path = `${mediaFolder(kind, category)}/${crypto.randomUUID()}/${name}.${extension}`;
  const client = createBrowserSupabase();

  if (file.size <= CHUNK) {
    onProgress(15);
    const { error } = await client.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type, cacheControl: "31536000", upsert: false });
    if (error) throw new UploadError("upload_failed");
    onProgress(100);
    return { path, fileName: file.name, ...details };
  }

  const token = async () => {
    const { data } = await client.auth.getSession();
    if (!data.session) throw new UploadError("not_authorized");
    return data.session.access_token;
  };
  const stored = await new Promise<string>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint: `${supabaseUrl}/storage/v1/upload/resumable`,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: { apikey: supabasePublishableKey, "x-upsert": "false" },
      // A long upload can outlive one access token.
      onBeforeRequest: async (request) => {
        request.setHeader("Authorization", `Bearer ${await token()}`);
      },
      chunkSize: CHUNK,
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: { bucketName: MEDIA_BUCKET, objectName: path, contentType: file.type, cacheControl: "31536000" },
      onError: (error) => reject(error instanceof UploadError ? error : new UploadError("upload_failed")),
      onProgress: (sent, total) => onProgress(Math.round((sent / total) * 100)),
      onSuccess: () => resolve(upload.options.metadata?.objectName ?? path),
    });
    signal?.addEventListener("abort", () => {
      void upload.abort(true);
      reject(new DOMException("aborted", "AbortError"));
    });
    void upload.findPreviousUploads().then((previous) => {
      const match = previous.find((entry) => entry.metadata.objectName?.startsWith(`${mediaFolder(kind, category)}/`));
      if (match) {
        // Continue under the address the earlier attempt used.
        upload.options.metadata = match.metadata;
        upload.resumeFromPreviousUpload(match);
      }
      upload.start();
    }, reject);
  });
  return { path: stored, fileName: file.name, ...details };
}
