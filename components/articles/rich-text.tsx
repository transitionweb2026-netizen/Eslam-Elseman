import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { Locale } from "@/content/types";
import { cn } from "@/lib/cn";
import { localizeHref } from "@/lib/cms/links";
import type { RichDocument, RichNode } from "@/lib/cms/rich-text";
import type { ResolveContext } from "@/lib/cms/site";

type Props = { document: RichDocument; locale: Locale; picture: ResolveContext["picture"] };

/**
 * Draws an article's text. Every node type is listed here by hand and no HTML from
 * the database is ever inserted, so a stored text cannot run code on the page.
 */
export function RichText({ document, locale, picture }: Props) {
  const alignment = (node: RichNode) =>
    node.attrs?.textAlign === "center" ? "text-center" : node.attrs?.textAlign === "end" ? "text-end" : undefined;

  const children = (node: RichNode): ReactNode => node.content?.map((child, i) => <Fragment key={i}>{draw(child)}</Fragment>);

  function draw(node: RichNode): ReactNode {
    switch (node.type) {
      case "text":
        return (node.marks ?? []).reduce<ReactNode>((inner, mark) => {
          switch (mark.type) {
            case "bold":
              return <strong className="font-semibold text-ink">{inner}</strong>;
            case "italic":
              return <em>{inner}</em>;
            case "underline":
              return <u className="decoration-gold underline-offset-4">{inner}</u>;
            case "strike":
              return <s>{inner}</s>;
            case "link": {
              const href = localizeHref(mark.attrs.href, locale);
              if (!href) return inner;
              const className = "font-medium text-gold-deep underline decoration-gold/50 underline-offset-4 hover:decoration-gold";
              return href.startsWith("/") ? (
                <Link href={href} className={className}>
                  {inner}
                </Link>
              ) : (
                <a href={href} className={className} {...(/^https?:/.test(href) && { target: "_blank", rel: "noopener noreferrer" })}>
                  {inner}
                </a>
              );
            }
          }
        }, node.text);
      case "hardBreak":
        return <br />;
      case "paragraph":
        return node.content?.length ? <p className={alignment(node)}>{children(node)}</p> : null;
      case "heading": {
        const Tag = node.attrs?.level === 3 ? "h3" : node.attrs?.level === 4 ? "h4" : "h2";
        const size = { h2: "t-sub !mt-14", h3: "font-display text-2xl font-semibold !mt-10", h4: "font-display text-xl font-semibold !mt-8" }[Tag];
        return <Tag className={cn(size, "text-ink", alignment(node))}>{children(node)}</Tag>;
      }
      case "bulletList":
        return <ul className="list-disc space-y-2 ps-6 marker:text-gold">{children(node)}</ul>;
      case "orderedList":
        return (
          <ol start={typeof node.attrs?.start === "number" ? node.attrs.start : undefined} className="list-decimal space-y-2 ps-6 marker:font-semibold marker:text-gold-deep">
            {children(node)}
          </ol>
        );
      case "listItem":
        return <li className="space-y-2 ps-1">{children(node)}</li>;
      case "blockquote":
        return <blockquote className="space-y-3 border-s-2 border-gold ps-6 text-xl text-ink">{children(node)}</blockquote>;
      case "horizontalRule":
        return <hr className="!my-12 border-gold/40" />;
      case "mediaImage": {
        const photo = picture(node.attrs?.mediaId);
        if (!photo) return null;
        const caption = typeof node.attrs?.caption === "string" ? node.attrs.caption : "";
        return (
          <figure className="!my-10">
            <Image
              src={photo.src}
              alt={photo.alt}
              placeholder="blur"
              sizes="(min-width: 64rem) 46rem, 92vw"
              className="cut-te h-auto w-full bg-ink [--cut:24px]"
            />
            {caption && <figcaption className="mt-3 text-sm text-stone">{caption}</figcaption>}
          </figure>
        );
      }
      case "youtube": {
        const id = node.attrs?.videoId;
        if (typeof id !== "string" || !/^[\w-]{11}$/.test(id)) return null;
        const portrait = node.attrs?.portrait === true;
        return (
          <div className={cn("cut-te relative !my-10 overflow-hidden bg-black [--cut:24px]", portrait ? "mx-auto aspect-[9/16] max-w-80" : "aspect-video")}>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
              title="YouTube"
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          </div>
        );
      }
      default:
        return null;
    }
  }

  return <div className="space-y-6 text-lg leading-[1.9] text-ink/85">{children(document)}</div>;
}
