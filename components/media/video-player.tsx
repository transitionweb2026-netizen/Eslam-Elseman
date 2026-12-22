import { cn } from "@/lib/cn";
import type { VideoSource } from "@/lib/video";

/**
 * Plays a resolved video source in its own shape: 9:16 for vertical videos
 * (YouTube Shorts, files) and 16:9 for horizontal ones — never cropped.
 */
export function VideoPlayer({ source, title, className }: { source: VideoSource; title: string; className?: string }) {
  if (source.kind === "link") return null;
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-black",
        source.orientation === "portrait" ? "aspect-[9/16]" : "aspect-video",
        className,
      )}
    >
      {source.kind === "youtube" ? (
        <iframe
          src={source.embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      ) : (
        <video
          src={source.url}
          title={title}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="absolute inset-0 size-full object-contain"
        />
      )}
    </div>
  );
}
