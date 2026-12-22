import { Activity, HeartPulse, ScanSearch, Scissors, ShieldPlus, Stethoscope, type LucideIcon } from "lucide-react";

/** Icons offered for a specialty in the dashboard (lib/cms/entities.ts). */
const icons: Record<string, LucideIcon> = {
  scope: ScanSearch,
  scissors: Scissors,
  stethoscope: Stethoscope,
  activity: Activity,
  heart: HeartPulse,
  shield: ShieldPlus,
};

/** Optional; the original cards have none. */
export function SpecialtyIcon({ name }: { name: string }) {
  const Icon = icons[name];
  return Icon ? <Icon aria-hidden className="mb-3 block size-6" strokeWidth={1.6} /> : null;
}
