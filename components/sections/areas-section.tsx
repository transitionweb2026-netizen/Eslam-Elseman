import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { SpecialtyAreas } from "./specialty-areas";
import type { IndexedSectionProps } from "./types";

type Props = IndexedSectionProps & {
  /** areas: "Areas of care" (About page). highlights: specialty highlights (Services page). */
  copy: "areas" | "highlights";
  surface?: string;
};

/** The four areas of care as a section of their own, for the About and Services pages. */
export function AreasSection({ locale, t, index, copy, surface = "bg-ivory" }: Props) {
  const h = t.specialties[copy];

  return (
    <section id="specialties" aria-labelledby="areas-title" className={cn("relative", surface)}>
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id="areas-title" index={index} eyebrow={h.eyebrow} title={h.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{h.intro}</p>
        </div>
        <SpecialtyAreas locale={locale} t={t} className="mt-14" />
      </div>
    </section>
  );
}
