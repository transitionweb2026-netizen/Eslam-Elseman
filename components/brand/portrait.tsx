import Image from "next/image";
import type { Site } from "@/lib/cms/site";

type Props = {
  doctor: Pick<Site["doctor"], "portrait" | "portraitIsStandIn">;
  alt: string;
  /** Visible chip on the stand-in photo. */
  pendingLabel: string;
  /** Rendered width of the lens. */
  sizes: string;
};

/**
 * The doctor's portrait for a ScopeLens. Until the real one is supplied, a stock
 * photo of a masked surgeon stands in, always labelled as temporary so it is
 * never taken for the doctor.
 */
export function Portrait({ doctor, alt, pendingLabel, sizes }: Props) {
  const { portrait, portraitIsStandIn } = doctor;
  if (portrait && !portraitIsStandIn) {
    return (
      <Image
        src={portrait.src}
        alt={portrait.alt || alt}
        fill
        placeholder="blur"
        sizes={sizes}
        className="object-cover"
        style={{ objectPosition: portrait.position }}
      />
    );
  }
  return (
    <div className="relative grid size-full place-items-center bg-ink">
      {portrait && (
        <Image
          src={portrait.src}
          alt={portrait.alt}
          fill
          placeholder="blur"
          sizes={sizes}
          className="object-cover sepia-[0.25]"
          style={{ objectPosition: portrait.position }}
        />
      )}
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/10 via-45% to-transparent" />
      <span className="pending pending--dark absolute bottom-[13%] max-w-[72%] text-center text-[0.7rem] !whitespace-normal">
        {pendingLabel}
      </span>
    </div>
  );
}
