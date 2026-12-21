import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "gold" | "ink" | "lemon" | "outline" | "outline-dark";
type Size = "sm" | "md" | "lg";

type CommonProps = {
  variant?: Variant;
  size?: Size;
  /** Stretch to the full width of the parent. */
  block?: boolean;
  /** Replaces the default directional arrow. */
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
};

type AnchorRest = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps | "href"> & {
  href: string;
};
type ButtonRest = Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & {
  href?: undefined;
};

/**
 * The signature "blade" button: chamfered on two opposite corners,
 * with a capped arrow that rolls over in the reading direction on hover.
 * Renders a link when `href` is given, otherwise a button.
 */
export function BladeButton(props: CommonProps & (AnchorRest | ButtonRest)) {
  const { variant = "gold", size = "md", block, icon, className, children, ...rest } = props;

  const classes = cn(
    "blade",
    variant !== "gold" && `blade--${variant}`,
    size !== "md" && `blade--${size}`,
    block && "blade--block",
    className,
  );

  const arrow = icon ?? (
    <ArrowRight aria-hidden className="size-[1.15rem] rtl:-scale-x-100" strokeWidth={1.75} />
  );

  const inner = (
    <>
      <span className="blade__label">{children}</span>
      <span className="blade__cap" aria-hidden>
        <span className="blade__arrow blade__arrow--now">{arrow}</span>
        <span className="blade__arrow blade__arrow--next">{arrow}</span>
      </span>
    </>
  );

  if (rest.href !== undefined) {
    const { href, ...anchorProps } = rest as AnchorRest;
    // In-page anchors and external schemes stay plain links; routes use next/link.
    if (/^(#|https?:|mailto:|tel:)/.test(href)) {
      return (
        <a href={href} className={classes} {...anchorProps}>
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorProps}>
        {inner}
      </Link>
    );
  }

  const { href: _unused, ...buttonProps } = rest as ButtonRest;
  void _unused;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {inner}
    </button>
  );
}
