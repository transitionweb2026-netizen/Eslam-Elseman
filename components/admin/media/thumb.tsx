import { FileText, Film } from "lucide-react";
import Image from "next/image";
import type { MediaRow } from "@/lib/cms/records";
import { mediaUrl } from "@/lib/cms/media-url";
import { cn } from "@/lib/cn";

type Props = { media: Pick<MediaRow, "kind" | "storage_path" | "position" | "blur_data_url">; sizes: string; className?: string };

/** Fills its (relative) parent with the image, or with an icon for other files. */
export function MediaThumb({ media, sizes, className }: Props) {
  if (media.kind !== "image") {
    const Icon = media.kind === "video" ? Film : FileText;
    return (
      <span className="absolute inset-0 grid place-items-center bg-ink-2">
        <Icon aria-hidden className="size-8 text-gold" strokeWidth={1.5} />
      </span>
    );
  }
  return (
    <Image
      src={mediaUrl(media.storage_path)}
      alt=""
      fill
      sizes={sizes}
      {...(media.blur_data_url && { placeholder: "blur" as const, blurDataURL: media.blur_data_url })}
      className={cn("object-cover", className)}
      style={{ objectPosition: media.position }}
    />
  );
}
