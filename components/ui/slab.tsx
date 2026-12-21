import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Corner = "ts" | "te" | "be" | "bs";
type Shape = "blade" | Corner;

/** Which corners each shape cuts off (logical: they mirror in RTL). */
const corners: Record<Shape, readonly Corner[]> = {
  blade: ["ts", "be"],
  ts: ["ts"],
  te: ["te"],
  be: ["be"],
  bs: ["bs"],
};

type Props = {
  shape?: Shape;
  /** Material of the side walls. */
  skin?: "gild" | "ink" | "lemon" | "bone" | "paper";
  /** Largest tilt towards the pointer, in degrees. 0 keeps the slab still (forms). */
  tilt?: number;
  /** Already standing when the page opens: no rise, no reaction to scrolling (heroes). */
  still?: boolean;
  /** Set to false when a parent is already the `.depth` interaction root. */
  root?: boolean;
  /** Darker cast shadow for slabs standing on a charcoal section. */
  onDark?: boolean;
  /** Surface of the front face (background, grain). */
  faceClassName?: string;
  /** Media clipped to the face, behind the content. */
  face?: ReactNode;
  contentClassName?: string;
  /** Full-size button or link; give it the class `slab__hit`. */
  hit?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** Content on the face. Children may use `.float` / `.rise` to leave the surface. */
  children?: ReactNode;
};

/**
 * A card that is itself a solid block: front face, side walls and chamfers.
 * All geometry and motion live in app/depth.css.
 * Size it with `[--cut:…]` and `[--depth:…]`.
 */
export function Slab({
  shape = "blade",
  skin = "gild",
  tilt = 8,
  still,
  root = true,
  onDark,
  faceClassName,
  face,
  contentClassName,
  hit,
  className,
  style,
  children,
}: Props) {
  return (
    <div
      className={cn(
        "slab",
        `slab--${shape}`,
        `slab--${skin}`,
        still && "slab--still",
        onDark && "slab--dark-bg",
        root && tilt > 0 && "depth",
        className,
      )}
      style={{ "--tilt": tilt, ...style } as CSSProperties}
      data-tilt={root && tilt > 0 ? "" : undefined}
    >
      <div className="slab__eye">
        <div className="slab__rig">
          <span aria-hidden className="slab__cast" />
          {(["t", "b", "l", "r"] as const).map((side) => (
            <span key={side} aria-hidden className={`slab__wall slab__wall--${side}`} />
          ))}
          {corners[shape].map((corner) => (
            <span key={corner} aria-hidden className={`slab__bevel slab__bevel--${corner}`} />
          ))}

          <div className="slab__front">
            <div className={cn("slab__face", faceClassName)}>{face}</div>
            <span aria-hidden className="slab__glare" />
            <div className={cn("slab__content", contentClassName)}>{children}</div>
          </div>
        </div>
      </div>
      {hit}
    </div>
  );
}
