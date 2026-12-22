import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { cn } from "@/lib/cn";
import { surfaceClass } from "@/lib/cms/sections";
import { resolveStats } from "./stats";
import type { SectionProps } from "./types";

/** Large figures on solid charcoal blocks. */
export function Statistics({ site, data, surface, id, index }: SectionProps<"statistics">) {
  const stats = resolveStats(site, data.stats);
  if (stats.length === 0) return null;

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("relative", surfaceClass[surface])}>
      <div className="shell py-24 lg:py-32">
        <div className="reveal grid items-end gap-6 lg:grid-cols-12 lg:gap-x-12">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={data.eyebrow} title={data.title} className="lg:col-span-7" />
          <p className="max-w-md text-lg text-stone lg:col-span-5 lg:pb-2">{data.intro}</p>
        </div>
        <dl className={cn("mt-14 grid gap-12 sm:grid-cols-2", stats.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3")}>
          {stats.map((stat) => (
            <Slab
              key={stat.id}
              shape="te"
              skin="gild"
              tilt={9}
              className="tone-dark text-ivory [--cut:26px] [--depth:56px]"
              faceClassName="grain bg-ink"
              contentClassName="flex-col-reverse justify-end gap-5 p-7 sm:p-8"
            >
              <dt className="text-mist">{stat.label}</dt>
              <dd className="t3d">
                <span className="float num num-3d block text-6xl leading-none [--z:6px] sm:text-7xl">{stat.value}</span>
              </dd>
            </Slab>
          ))}
        </dl>
      </div>
    </section>
  );
}
