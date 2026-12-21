import { Hourglass } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * Marks a fact that has not been supplied by the doctor yet.
 * Used instead of placeholder data so nothing on the site is invented.
 */
export function Pending({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("pending", className)}>
      <Hourglass aria-hidden className="size-3 flex-none" strokeWidth={2} />
      {label}
    </span>
  );
}
