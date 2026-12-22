import type { SectionValues } from "@/lib/cms/sections";
import type { Site } from "@/lib/cms/site";

type Stats = SectionValues<"statistics">["stats"];
const pad = (n: number) => String(n).padStart(2, "0");

/** Figures counted from real content, or typed by the administrator. Empty ones are left out. */
export function resolveStats(site: Site, stats: Stats): { id: string; label: string; value: string }[] {
  const counted = {
    services: site.services.length ? pad(site.services.length) : "",
    specialties: site.specialties.length ? pad(site.specialties.length) : "",
    steps: site.journeySteps ? pad(site.journeySteps) : "",
    years: site.doctor.years ? String(site.doctor.years) : "",
  };
  return stats
    .map((stat) => ({ id: stat.id, label: stat.label, value: stat.source === "manual" ? stat.value.trim() : counted[stat.source] }))
    .filter((stat) => stat.value && stat.label);
}
