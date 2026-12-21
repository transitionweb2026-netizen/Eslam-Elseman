import { NotFoundView } from "@/components/not-found-view";

/**
 * Rendered when the page calls notFound() for an unsupported locale (e.g. /fr).
 * The layout renders a bare document in that case, so this fills the screen.
 */
export default function LocaleNotFound() {
  return <NotFoundView />;
}
