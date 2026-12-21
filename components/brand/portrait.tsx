import Image from "next/image";
import { doctor } from "@/content/doctor";
import { brandImages } from "@/lib/site";

type Props = {
  alt: string;
  pendingLabel: string;
  /** Rendered width of the lens. */
  sizes: string;
  /** Rendered width of the placeholder mark (about half the lens). */
  markSizes: string;
};

/** The doctor's portrait for a ScopeLens — or the logo mark until a portrait is supplied. */
export function Portrait({ alt, pendingLabel, sizes, markSizes }: Props) {
  if (doctor.portrait) {
    return (
      <Image
        src={doctor.portrait.src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    );
  }
  return (
    <div className="relative grid size-full place-items-center bg-[radial-gradient(circle_at_50%_38%,#3a3122_0%,#1e1a13_46%,#15120d_78%)]">
      <Image
        src={brandImages.mark.src}
        width={brandImages.mark.width}
        height={brandImages.mark.height}
        alt=""
        sizes={markSizes}
        className="w-[50%] -translate-y-[7%] drop-shadow-[0_18px_40px_rgb(208_154_21/0.25)]"
      />
      <span className="pending pending--dark absolute bottom-[15%] text-[0.7rem]">{pendingLabel}</span>
    </div>
  );
}
