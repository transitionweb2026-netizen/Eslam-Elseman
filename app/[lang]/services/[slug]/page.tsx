import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { hasLocale } from "@/content/types";
import { JsonLd } from "@/components/json-ld";
import { ServiceFacts, ServiceSections } from "@/components/services/service-detail";
import { BladeButton } from "@/components/ui/blade-button";
import { Pending } from "@/components/ui/pending";
import type { Site } from "@/lib/cms/site";
import { getPublishedSite, getSite } from "@/lib/cms/source";
import { serviceMetadata } from "@/lib/metadata";
import { serviceLabels, type ServiceItem } from "@/lib/services";
import { pageHref } from "@/lib/site";
import { serviceGraph } from "@/lib/structured-data";

type Props = PageProps<"/[lang]/services/[slug]">;
type Found = { site: Site; item: ServiceItem & { href: string } };

export async function generateStaticParams({ params }: { params: { lang: string } }) {
  if (!hasLocale(params.lang)) return [{ slug: "-" }];
  const site = await getPublishedSite(params.lang);
  const slugs = site.services.filter((item) => item.href).map((item) => ({ slug: item.id }));
  return slugs.length ? slugs : [{ slug: "-" }];
}

/** A procedure of the published services page, in an active language; otherwise a 404. */
async function findService(lang: string, rawSlug: string): Promise<Found | null> {
  if (!hasLocale(lang)) return null;
  const site = await getSite(lang);
  if (!site.pages.services || (lang === "en" && site.other === null && site.settings.defaultLocale !== "en")) return null;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {
    return null;
  }
  const item = site.services.find((entry) => entry.id === slug);
  return item?.href ? { site, item: { ...item, href: item.href } } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const found = await findService(lang, slug);
  return found ? serviceMetadata(found.site, found.item) : {};
}

/**
 * A procedure's own page: the same content as its popup (components/services/service-detail.tsx).
 * The popup shows this address while it is open, so a shared or reloaded link lands here.
 */
export default async function ServicePage({ params }: Props) {
  const { lang, slug } = await params;
  const found = await findService(lang, slug);
  if (!found) notFound();

  const { site, item } = found;
  const { locale, t } = site;
  const labels = serviceLabels(t);
  const services = site.pages.services;

  return (
    <>
      {services?.seo.structuredData && <JsonLd data={serviceGraph(site, item)} />}
      <article aria-labelledby="service-title">
        <header className="tone-dark grain relative isolate overflow-hidden bg-ink text-ivory">
          <div aria-hidden className="absolute inset-0 -z-10">
            <Image
              src={item.image.src}
              alt=""
              fill
              preload
              placeholder="blur"
              sizes="100vw"
              className="object-cover opacity-45"
              style={{ objectPosition: item.image.position }}
            />
            <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/70 to-ink/55" />
          </div>
          <div className="shell pt-36 pb-16 lg:pt-48 lg:pb-20">
            <nav aria-label={t.common.breadcrumb}>
              <ol className="flex flex-wrap items-center gap-2 text-sm text-ivory/90">
                <li>
                  <Link href={pageHref(locale, "home")} className="hover:text-lemon">
                    {t.common.breadcrumbHome}
                  </Link>
                </li>
                <li aria-hidden className="h-px w-5 bg-gold" />
                <li>
                  <Link href={pageHref(locale, "services")} className="hover:text-lemon">
                    {services?.label}
                  </Link>
                </li>
              </ol>
            </nav>
            {item.categoryLabel && (
              <p className="cut-blade mt-8 inline-block bg-lemon px-3 py-1 text-xs font-semibold text-ink [--cut:6px]">{item.categoryLabel}</p>
            )}
            <h1 id="service-title" className="t-page mt-5 max-w-4xl">
              {item.name}
            </h1>
            {!item.confirmed && <Pending label={labels.unconfirmed} className="pending--dark mt-6" />}
          </div>
        </header>

        <div className="bg-ivory">
          <div className="shell grid gap-14 py-16 lg:grid-cols-12 lg:gap-x-16 lg:py-24">
            <div className="lg:col-span-8">
              <p className="border-s-2 border-gold ps-6 text-xl leading-relaxed font-medium text-ink">{item.summary}</p>
              <ServiceSections item={item} labels={labels} level={1} />
            </div>

            <aside className="lg:col-span-4">
              <div className="space-y-8 lg:sticky lg:top-28">
                <ServiceFacts item={item} labels={labels} className="tone-dark cut-be bg-ink px-6 pt-6 pb-7 text-ivory [--cut:20px] sm:px-8" />
                <BladeButton href={item.bookHref}>{item.bookLabel}</BladeButton>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
