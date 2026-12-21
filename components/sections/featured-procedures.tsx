import { featuredServiceIds } from "@/content/services";
import { ServiceCatalog } from "@/components/services/service-catalog";
import { IncisionLink } from "@/components/ui/incision-link";
import { SectionHeading } from "@/components/ui/section-heading";
import { serviceItems, serviceLabels } from "@/lib/services";
import { anchors, pageHref } from "@/lib/site";
import type { IndexedSectionProps } from "./types";

/** Home page: a selection of procedure cards, each opening the procedure popup. */
export function FeaturedProcedures({ locale, t, index }: IndexedSectionProps) {
  const f = t.services.featured;
  const all = serviceItems(locale, t);
  const items = featuredServiceIds
    .map((id) => all.find((item) => item.id === id))
    .filter((item) => item !== undefined)
    .map((item, i) => ({ ...item, number: String(i + 1).padStart(2, "0") }));

  return (
    <section id="featured-procedures" aria-labelledby="featured-procedures-title" className="relative bg-bone">
      <div className="shell relative py-20 lg:py-28">
        <div className="reveal grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <SectionHeading id="featured-procedures-title" index={index} eyebrow={f.eyebrow} title={f.title} className="lg:col-span-7" />
          <div className="flex flex-col items-start gap-6 lg:col-span-5 lg:pb-2">
            <p className="text-lg text-stone">{f.intro}</p>
            <IncisionLink
              href={pageHref(locale, "services", { hash: anchors.procedures })}
              className="text-ink"
              lineColor="var(--color-gold-deep)"
            >
              {f.all}
            </IncisionLink>
          </div>
        </div>

        <ServiceCatalog className="mt-12 lg:mt-16" items={items} labels={serviceLabels(t)} listLabel={t.services.listLabel} />
      </div>
    </section>
  );
}
