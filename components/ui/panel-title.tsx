import type { ReactNode } from "react";

/** Heading of a half-width panel: an icon tile and the panel's name. */
export function PanelTitle({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-4 font-display text-2xl leading-tight font-semibold">
      <span aria-hidden className="cut-blade grid size-12 flex-none place-items-center bg-ink text-lemon [--cut:9px] [&>svg]:size-5">
        {icon}
      </span>
      {children}
    </h3>
  );
}
