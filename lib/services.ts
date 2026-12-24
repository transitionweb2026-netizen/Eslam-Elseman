import type { UiTexts } from "@/lib/cms/interface-texts";
import type { Picture } from "./images";

/** A procedure resolved for one locale — the serializable shape the cards and popup use. */
export type ServiceItem = {
  /** Id of the content item, used by sections that pick procedures. */
  recordId: string;
  /** Name in addresses, e.g. /ar/services/thyroid. */
  id: string;
  /** The procedure's own page, which its popup also shows in the address bar; null while the services page is not published. */
  href: string | null;
  number: string;
  /** Slug of its specialty. */
  category: string;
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
  gallery: Picture[];
  bookLabel: string;
  /** Booking form with this procedure preselected, unless another destination is set. */
  bookHref: string;
};

export type CategoryOption = { id: string; label: string; count: number };

/** Labels shared by every procedure card and popup. */
export type ServiceLabels = UiTexts["popup"] & { open: string; close: string; unconfirmed: string };

export const serviceLabels = (t: UiTexts): ServiceLabels => ({
  ...t.popup,
  open: t.services.open,
  close: t.common.close,
  unconfirmed: t.pending.unconfirmed,
});
