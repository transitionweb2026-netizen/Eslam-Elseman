import { PortRing } from "@/components/brand/port-ring";
import { ServiceCatalog } from "@/components/services/service-catalog";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { serviceLabels } from "@/lib/services";
import type { SectionProps } from "./types";

/** Services page: every procedure as a card; each card opens its full popup. */
export function Services({ site, data: s, id, index }: SectionProps<"services_index">) {
  const { t, services } = site;
  const showNotice = s.show_notice && services.some((service) => !service.confirmed);

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="relative bg-bone">
      {/* Folder tab rising out of the section edge */}
      {s.tab && (
        <div
          aria-hidden
          className="cut-te absolute start-0 top-0 flex h-12 w-[min(24rem,72%)] -translate-y-full items-center gap-3 bg-bone ps-5 [--cut:48px] sm:ps-8 lg:ps-12"
        >
          <PortRing className="size-4" core="fill-gold-deep" ring="stroke-gold" />
          <span className="eyebrow-latin text-gold-deep">{s.tab}</span>
        </div>
      )}

      {/* Cutting-mat dot field */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(21_18_13/0.10)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:radial-gradient(70%_55%_at_85%_10%,black,transparent)] rtl:[mask-image:radial-gradient(70%_55%_at_15%_10%,black,transparent)]"
      />

      <div className="shell relative py-20 lg:py-28">
        <div className="reveal grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={s.eyebrow} title={s.title} className="lg:col-span-7" />
          <div className="lg:col-span-5 lg:pb-2">
            <p className="text-lg text-stone">{s.intro}</p>
            {showNotice && <Pending label={t.services.notice} className="mt-5 whitespace-normal" />}
          </div>
        </div>

        <ServiceCatalog
          className="mt-12 lg:mt-14"
          items={services}
          labels={serviceLabels(t)}
          listLabel={t.services.listLabel}
          filter={{ label: t.services.filterLabel, all: t.services.all, categories: site.serviceCategories }}
          help={
            s.help_title && s.help_image
              ? { title: s.help_title, text: s.help_text, label: s.help_label, href: s.help_href, image: s.help_image }
              : undefined
          }
          readUrl
        />
      </div>
    </section>
  );
}
