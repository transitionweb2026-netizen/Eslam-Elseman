import Image from "next/image";
import type { Picture } from "@/lib/images";
import { cn } from "@/lib/cn";

/**
 * The full-width photo behind a hero. Decorative: the copy carries the meaning.
 * Styles and motion live in app/hero.css. To change a page's photo, edit its
 * `home-hero` / `hero-…` entry in content/images.ts.
 */
export function HeroCover({ photo }: { photo: Picture }) {
  return (
    <div aria-hidden className="cover">
      <div className="cover__photo">
        <Image
          src={photo.src}
          alt=""
          fill
          preload
          fetchPriority="high"
          placeholder="blur"
          // On phones the landscape photo is cropped to a tall frame, so it is drawn wider than the screen
          sizes="(min-width: 64rem) 100vw, 230vw"
          className={cn("object-cover", photo.mirror && "rtl:-scale-x-100")}
          style={{ objectPosition: photo.position }}
        />
      </div>
      <div className="cover__shade" />
    </div>
  );
}
