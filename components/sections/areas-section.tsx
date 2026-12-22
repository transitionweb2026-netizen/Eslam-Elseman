import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { SpecialtyAreas } from "./specialty-areas";
import type { SectionProps } from "./types";

/** The areas of care as a section of their own, for the About and Services pages. */
export function AreasSection({ site, data: h, surface, id, index }: SectionProps<"specialty_areas">) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={h.eyebrow} title={h.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{h.intro}</p>
        </div>
        <SpecialtyAreas site={site} id={id} className="mt-14" />
      </div>
    </section>
  );
}
