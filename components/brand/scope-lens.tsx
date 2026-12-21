import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

const TICKS = 72;
const round = (n: number) => Math.round(n * 100) / 100;

const ticks = Array.from({ length: TICKS }, (_, i) => {
  const angle = (i / TICKS) * Math.PI * 2 - Math.PI / 2;
  const major = i % 6 === 0;
  const r1 = 95;
  const r2 = major ? 89 : 92;
  return {
    major,
    x1: round(100 + Math.cos(angle) * r1),
    y1: round(100 + Math.sin(angle) * r1),
    x2: round(100 + Math.cos(angle) * r2),
    y2: round(100 + Math.sin(angle) * r2),
  };
});

type Props = {
  children: ReactNode;
  className?: string;
  /** Draw the outer ring on first paint. */
  animate?: boolean;
};

/**
 * "Scope lens": a circular aperture with a calibrated bezel and an offset ring —
 * the laparoscope's field of view, and the head + halo of the logo figure.
 */
export function ScopeLens({ children, className, animate }: Props) {
  return (
    <div className={cn("relative aspect-square", className)}>
      <svg viewBox="0 0 200 200" aria-hidden className="absolute inset-0 size-full overflow-visible">
        <circle
          cx="100"
          cy="100"
          r="99.4"
          fill="none"
          strokeWidth="0.7"
          className={cn("stroke-lemon/80", animate && "anim-ring")}
          style={{ "--len": 625 } as CSSProperties}
        />
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            strokeWidth={t.major ? 0.9 : 0.5}
            className={t.major ? "stroke-gold" : "stroke-gold/45"}
          />
        ))}
        {/* reticle marks */}
        <g className="stroke-lemon/70" strokeWidth="0.7">
          <line x1="100" y1="-9" x2="100" y2="3" />
          <line x1="100" y1="197" x2="100" y2="209" />
          <line x1="-9" y1="100" x2="3" y2="100" />
          <line x1="197" y1="100" x2="209" y2="100" />
        </g>
      </svg>
      <div className="absolute inset-[8.5%] overflow-hidden rounded-full">{children}</div>
    </div>
  );
}
