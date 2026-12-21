import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/** Slices from the underside of the ring to its lit top. */
const slices = ["#5f4407", "#7d5a0a", "#8a640c", "#a87a0f", "#b98512", "#d09a15", "#dfae2e", "#f1d667", "#fff384"];

type Props = {
  /** Diameter, e.g. "24rem". */
  size?: string;
  className?: string;
};

/**
 * The logo's head and halo as solid 3D objects: a gold sphere with a thick ring
 * turning around it. Stands behind card sections and turns as the page scrolls.
 * Place it in a positioned parent; decorative only.
 */
export function Halo3D({ size = "22rem", className }: Props) {
  return (
    <div aria-hidden className={cn("halo", className)} style={{ "--size": size } as CSSProperties}>
      <div className="halo__stage">
        <span className="halo__ball" />
        <div className="halo__orbit">
          <div className="halo__ring">
            {slices.map((color, i) => (
              <span key={color} className="halo__slice" style={{ "--i": i, "--slice": color } as CSSProperties} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
