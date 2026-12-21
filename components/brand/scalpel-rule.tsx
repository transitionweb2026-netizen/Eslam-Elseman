import { cn } from "@/lib/cn";

type Props = {
  className?: string;
  /** dark: gold → lemon (on charcoal). light: deep gold → gold (on ivory). ink: charcoal (on lemon/gold). */
  tone?: "dark" | "light" | "ink";
};

const tones = {
  dark: { blade: "fill-gold", bolster: "bg-gold", line: "from-gold to-lemon", handle: "fill-lemon" },
  light: { blade: "fill-gold-deep", bolster: "bg-gold-deep", line: "from-gold-deep to-gold", handle: "fill-gold" },
  ink: { blade: "fill-ink", bolster: "bg-ink", line: "from-ink to-ink/60", handle: "fill-ink/60" },
} as const;

/**
 * The scalpel baseline from the logo, used as a divider and timeline:
 * blade at the start, a long incision line, and a slotted handle at the end.
 * Mirrors automatically in right-to-left layouts.
 */
export function ScalpelRule({ className, tone = "dark" }: Props) {
  const c = tones[tone];
  return (
    <div aria-hidden className={cn("flex items-center", className)}>
      <svg viewBox="0 0 44 12" className="h-3 w-11 flex-none rtl:-scale-x-100">
        <path className={c.blade} d="M44 3.2H18.2c-1.9 0-2.9-2.2-5.6-2.2C7 1 2.6 5.2 1 10.8h43z" />
      </svg>
      <span className={cn("mx-[3px] h-[9px] w-[3px] flex-none", c.bolster)} />
      <span className={cn("h-[2px] flex-1 bg-linear-to-r rtl:bg-linear-to-l", c.line)} />
      <svg viewBox="0 0 22 12" className="h-3 w-[22px] flex-none rtl:-scale-x-100">
        <path
          className={c.handle}
          fillRule="evenodd"
          d="M0 2h17a4 4 0 0 1 0 8H0zM8.5 5.2h8.2a.8.8 0 0 1 0 1.6H8.5a.8.8 0 0 1 0-1.6z"
        />
      </svg>
    </div>
  );
}
