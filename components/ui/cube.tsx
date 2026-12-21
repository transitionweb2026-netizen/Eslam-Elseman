import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  /** Shown on the front and again on the side that rolls into view. Defaults to an arrow. */
  icon?: ReactNode;
  className?: string;
};

/**
 * A small solid cube that rolls over when its card becomes active.
 * Decorative; use it inside a `Slab`. Size with `[--s:…]`, colours with
 * `[--cube-front:…]` / `[--cube-next:…]`.
 */
export function Cube({ icon, className }: Props) {
  const mark = icon ?? <ArrowRight className="size-[46%] rtl:-scale-x-100" strokeWidth={1.8} />;
  return (
    <span aria-hidden className={cn("cube block", className)}>
      <span className="cube__side cube__side--l" />
      <span className="cube__side cube__side--r" />
      <span className="cube__side cube__side--top" />
      <span className="cube__side cube__side--next">{mark}</span>
      <span className="cube__side cube__side--front">{mark}</span>
    </span>
  );
}
