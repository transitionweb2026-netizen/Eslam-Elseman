import { ServiceCatalog } from "@/components/services/service-catalog";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { serviceLabels } from "@/lib/services";
import type { SectionProps } from "./types";

/** A selection of procedure cards, each opening the procedure popup. */
export function FeaturedProcedures({ site, data: f, surface, id, index }: SectionProps<"featured_services">) {
  const items = f.services
    .map((recordId) => site.services.find((item) => item.recordId === recordId))
    .filter((item) => item !== undefined)
    .map((item, i) => ({ ...item, number: String(i + 1).padStart(2, "0") }));

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell relative py-20 lg:py-28">
        <div className="reveal grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={f.eyebrow} title={f.title} className="lg:col-span-7" />
          <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:pb-2">
            <p className="text-lg text-stone">{f.intro}</p>
            {f.link_href && f.link_label && (
              <IncisionLink href={f.link_href} className="text-ink" lineColor="var(--color-gold-deep)">
                {f.link_label}
              </IncisionLink>
            )}
          </div>
        </div>

        <ServiceCatalog className="mt-12 lg:mt-16" items={items} labels={serviceLabels(site.t)} listLabel={site.t.services.listLabel} />
      </div>
    </section>
  );
}
