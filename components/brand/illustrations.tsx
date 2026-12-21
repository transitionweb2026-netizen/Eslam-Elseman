import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/**
 * Laparoscopic triangulation: a camera port and two working ports on the
 * abdominal wall converge on a target inside a field-of-view ring.
 * Instruments draw in when the parent `.group` is hovered.
 */
export function TriangulationArt({ className }: { className?: string }) {
  // On hover the instruments are re-drawn from the port towards the target.
  const draw = "[--len:160] [stroke-dasharray:160] group-hover:[animation:ring-draw_1.1s_var(--ease-surgical)_both]";
  return (
    <svg viewBox="0 0 320 240" aria-hidden className={cn("overflow-visible", className)}>
      {/* abdominal wall */}
      <path d="M14 86C82 30 238 30 306 86" fill="none" strokeWidth="1.4" className="stroke-gold/70" />
      <path d="M14 98C82 42 238 42 306 98" fill="none" strokeWidth="0.6" strokeDasharray="3 5" className="stroke-gold/40" />

      {/* field of view */}
      <g className="origin-[160px_172px] transition-transform duration-[1400ms] ease-[var(--ease-surgical)] group-hover:rotate-90">
        <circle cx="160" cy="172" r="40" fill="none" strokeWidth="0.8" strokeDasharray="2 6" className="stroke-lemon/70" />
      </g>
      <circle cx="160" cy="172" r="24" className="fill-gold/15" />
      <circle cx="160" cy="172" r="5" className="fill-lemon" />
      <path d="M160 156v8M160 180v8M144 172h8M168 172h8" strokeWidth="1" className="stroke-lemon" />

      {/* instruments */}
      <path d="M76 60L150 166" strokeWidth="2" strokeLinecap="round" className={cn("stroke-lemon", draw)} />
      <path d="M244 60L170 166" strokeWidth="2" strokeLinecap="round" className={cn("stroke-lemon", draw)} style={{ animationDelay: "120ms" } as CSSProperties} />
      <path d="M160 42V150" strokeWidth="1.4" strokeDasharray="4 4" className="stroke-mist/70" />

      {/* ports */}
      {[
        [76, 60],
        [160, 44],
        [244, 60],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="10" fill="none" strokeWidth="1.2" className="stroke-lemon" />
          <circle cx={x} cy={y} r="5.5" className="fill-gold" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Open surgery: a long incision closed with interrupted sutures, led by a
 * scalpel. Stitches tighten one after another when the parent `.group` is hovered.
 */
export function SutureArt({ className }: { className?: string }) {
  const stitches = [40, 76, 112, 148, 184, 220];
  return (
    <svg viewBox="0 72 320 72" aria-hidden className={cn("overflow-visible", className)}>
      <path d="M22 108H262" strokeWidth="2" strokeLinecap="round" className="stroke-ink" />
      <path d="M22 108H262" strokeWidth="10" strokeLinecap="round" className="stroke-ink/[0.06]" />
      {stitches.map((x, i) => (
        <g
          key={x}
          className="origin-center transition-transform duration-500 ease-[var(--ease-surgical)] [transform-box:fill-box] group-hover:scale-y-[0.72]"
          style={{ transitionDelay: `${i * 70}ms` } as CSSProperties}
        >
          <path d={`M${x - 7} 88L${x + 7} 128`} strokeWidth="2.2" strokeLinecap="round" className="stroke-ink" />
          <circle cx={x - 7} cy="88" r="2.6" className="fill-gold-deep" />
          <circle cx={x + 7} cy="128" r="2.6" className="fill-gold-deep" />
        </g>
      ))}
      {/* scalpel */}
      <g className="transition-transform duration-700 ease-[var(--ease-surgical)] group-hover:translate-x-3">
        <path d="M262 108l20-10.5c6-3 12-3 16 .5l2 2-38 8z" className="fill-ink" />
        <rect x="298" y="96" width="20" height="9" rx="3" className="fill-ink" transform="rotate(-6 298 96)" />
      </g>
    </svg>
  );
}
