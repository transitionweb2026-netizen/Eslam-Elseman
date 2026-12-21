import type { Dictionary } from "@/content/dictionaries/ar";
import { serviceCategories, services, type ServiceCategory } from "@/content/services";
import type { Locale } from "@/content/types";
import { picture, type Picture } from "./images";
import { anchors, pageHref } from "./site";

/** A procedure resolved for one locale — the serializable shape the cards and popup use. */
export type ServiceItem = {
  id: string;
  number: string;
  category: ServiceCategory;
  categoryLabel: string;
  name: string;
  summary: string;
  confirmed: boolean;
  image: Picture;
  overview: string;
  steps: string[];
  facts: { label: string; value: string }[];
  benefits: string[];
  faq: { q: string; a: string }[];
  /** Booking form with this procedure preselected. */
  bookHref: string;
};

export type CategoryOption = { id: ServiceCategory; label: string; count: number };

/** Labels shared by every procedure card and popup. */
export type ServiceLabels = Dictionary["services"]["modal"] & {
  open: string;
  close: string;
  unconfirmed: string;
  help: Dictionary["services"]["help"];
};

export function serviceLabels(t: Dictionary): ServiceLabels {
  return {
    ...t.services.modal,
    open: t.services.open,
    close: t.a11y.close,
    unconfirmed: t.pending.unconfirmed,
    help: t.services.help,
  };
}

export function serviceItems(locale: Locale, t: Dictionary): ServiceItem[] {
  const factLabels = t.services.modal.factLabels;
  const categoryLabel = (id: ServiceCategory) => serviceCategories.find((c) => c.id === id)?.label[locale] ?? id;

  return services.map((service, i) => {
    const { details } = service;
    return {
      id: service.id,
      number: String(i + 1).padStart(2, "0"),
      category: service.category,
      categoryLabel: categoryLabel(service.category),
      name: service.name[locale],
      summary: service.summary[locale],
      confirmed: service.confirmed,
      image: picture(service.image, locale),
      overview: details.overview[locale],
      steps: details.steps[locale],
      facts: (Object.keys(factLabels) as (keyof typeof factLabels)[]).map((key) => ({
        label: factLabels[key],
        value: details.facts[key][locale],
      })),
      benefits: details.benefits[locale],
      faq: details.faq.map((item) => ({ q: item.q[locale], a: item.a[locale] })),
      bookHref: pageHref(locale, "contact", { query: { service: service.id }, hash: anchors.booking }),
    };
  });
}

export function categoryOptions(locale: Locale): CategoryOption[] {
  return serviceCategories.map((c) => ({
    id: c.id,
    label: c.label[locale],
    count: services.filter((service) => service.category === c.id).length,
  }));
}
