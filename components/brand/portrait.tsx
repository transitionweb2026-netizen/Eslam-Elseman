import Image from "next/image";
import { doctor } from "@/content/doctor";
import type { Locale } from "@/content/types";
import { picture } from "@/lib/images";

type Props = {
  locale: Locale;
  alt: string;
  /** Visible chip on the stand-in photo. */
  pendingLabel: string;
  /** Rendered width of the lens. */
  sizes: string;
};

/**
 * The doctor's portrait for a ScopeLens. Until `doctor.portrait` is supplied, a
 * stock photo of a masked surgeon stands in, always labelled as temporary so it
 * is never taken for the doctor.
 */
export function Portrait({ locale, alt, pendingLabel, sizes }: Props) {
  if (doctor.portrait) {
    return <Image src={doctor.portrait.src} alt={alt} fill sizes={sizes} className="object-cover" />;
  }
  const standIn = picture("doctor-placeholder", locale);
  return (
    <div className="relative grid size-full place-items-center bg-ink">
      <Image src={standIn.src} alt={standIn.alt} fill placeholder="blur" sizes={sizes} className="object-cover sepia-[0.25]" />
      <div aria-hidden className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/10 via-45% to-transparent" />
      <span className="pending pending--dark absolute bottom-[13%] max-w-[72%] text-center text-[0.7rem] !whitespace-normal">
        {pendingLabel}
      </span>
    </div>
  );
}
