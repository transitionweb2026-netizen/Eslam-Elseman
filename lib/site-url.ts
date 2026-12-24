/**
 * The website's public origin (canonical links, hreflang, sitemap, robots.txt,
 * share cards, structured data). No imports: next.config.ts uses it too, to stop a
 * deployment build that would publish a local address.
 *
 * Order: NEXT_PUBLIC_SITE_URL; on Vercel, a local value there is ignored in favour of
 * the project's production domain (VERCEL_PROJECT_PRODUCTION_URL, set by Vercel);
 * http://localhost:3000 only on this computer.
 */

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i;

const clean = (value: string | undefined) => (value ?? "").trim().replace(/\/+$/, "");

/** True for an address that only works on the developer's own computer. */
export function isLocalUrl(value: string): boolean {
  try {
    return LOCAL_HOST.test(new URL(value).hostname);
  } catch {
    return true;
  }
}

/** True while building or running on a hosting platform or CI, never on a developer's computer. */
export const isDeployment = () => Boolean(process.env.VERCEL || process.env.CI);

export function resolveSiteUrl(
  configuredValue = process.env.NEXT_PUBLIC_SITE_URL,
  vercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL,
): string {
  const configured = clean(configuredValue);
  if (/^https?:\/\/[^/\s]+$/.test(configured) && !isLocalUrl(configured)) return configured;
  const vercel = clean(vercelDomain).replace(/^https?:\/\//, "");
  if (vercel) return `https://${vercel}`;
  return configured || "http://localhost:3000";
}
