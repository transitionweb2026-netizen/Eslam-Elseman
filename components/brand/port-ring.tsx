import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** Tailwind fill class for the solid core. */
  core?: string;
  /** Tailwind stroke class for the offset ring. */
  ring?: string;
};

/**
 * The "port": a solid disc inside a thin offset ring — taken from the head of
 * the logo figure, and read as a laparoscopic port. Used as a marker everywhere.
 */
export function PortRing({ className, core = "fill-gold", ring = "stroke-lemon" }: Props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("flex-none", className)}>
      <circle cx="12" cy="12" r="6.6" className={core} />
      <circle cx="12" cy="12" r="10.6" fill="none" strokeWidth="1.3" className={ring} />
    </svg>
  );
}
