import Link from "next/link";
import type { AnchorHTMLAttributes, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children: ReactNode;
  /** Colour of the incision line and blade tip. Defaults to brand gold. */
  lineColor?: string;
};

/** Secondary action: text followed by a hairline that lengthens into a blade tip. */
export function IncisionLink({ href, children, className, lineColor, style, ...rest }: Props) {
  const props = {
    className: cn("incision", className),
    style: lineColor ? ({ ...style, "--incision-line": lineColor } as CSSProperties) : style,
    ...rest,
  };
  const inner = (
    <>
      <span className="incision__text">{children}</span>
      <span className="incision__line" aria-hidden />
    </>
  );

  // In-page anchors and external schemes stay plain links; routes use next/link.
  if (/^(#|https?:|mailto:|tel:)/.test(href)) {
    return (
      <a href={href} {...props}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {inner}
    </Link>
  );
}
