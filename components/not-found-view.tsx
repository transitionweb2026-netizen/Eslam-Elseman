import Image from "next/image";
import { BladeButton } from "@/components/ui/blade-button";
import { brandImages } from "@/lib/site";

/**
 * Bilingual 404 screen. Shared by `app/global-not-found.tsx` (unmatched URLs)
 * and `app/[lang]/not-found.tsx` (an unsupported locale such as /fr).
 */
export function NotFoundView() {
  return (
    <div className="tone-dark grain relative isolate grid min-h-svh place-items-center overflow-hidden bg-ink px-6 text-ivory">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(50%_50%_at_50%_40%,rgb(208_154_21/0.18),transparent_70%)]" />
      <main className="relative text-center">
        <Image
          src={brandImages.mark.src}
          width={brandImages.mark.width}
          height={brandImages.mark.height}
          alt=""
          sizes="80px"
          className="mx-auto w-20"
        />
        <p className="num text-logo-gradient mt-6 text-[clamp(6rem,18vw,10rem)] leading-none">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold">الصفحة غير موجودة</h1>
        <p lang="en" dir="ltr" className="mt-2 text-mist">
          This page could not be found.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <BladeButton href="/ar">الصفحة الرئيسية</BladeButton>
          <BladeButton href="/en" variant="outline-dark" lang="en">
            English home
          </BladeButton>
        </div>
      </main>
    </div>
  );
}
