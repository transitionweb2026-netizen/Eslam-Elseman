import { cn } from "@/lib/cn";

/**
 * Placeholder lines for text that has not been supplied yet (an article
 * excerpt, a patient's words). Drawn in the current text colour at low
 * opacity, so it works on light and dark surfaces. Purely decorative.
 */
export function Redacted({ lines = [100, 94, 62], className }: { lines?: number[]; className?: string }) {
  return (
    <span aria-hidden className={cn("block space-y-2.5", className)}>
      {lines.map((width, i) => (
        <span key={i} className="block h-2.5 bg-current opacity-[0.09]" style={{ width: `${width}%` }} />
      ))}
    </span>
  );
}
