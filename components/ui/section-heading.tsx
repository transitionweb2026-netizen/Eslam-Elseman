import { cn } from "@/lib/cn";
import { Emphasis } from "./emphasis";

export type Tone = "light" | "dark" | "lemon" | "gold";

const indexColor: Record<Tone, string> = {
  light: "text-gold-deep",
  dark: "text-gold",
  lemon: "text-ink",
  gold: "text-ink",
};
const lineColor: Record<Tone, string> = {
  light: "bg-gold",
  dark: "bg-gold",
  lemon: "bg-ink",
  gold: "bg-ink",
};
const eyebrowColor: Record<Tone, string> = {
  light: "text-gold-deep",
  dark: "text-lemon",
  lemon: "text-ink",
  gold: "text-ink",
};

type Props = {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  tone?: Tone;
  className?: string;
  titleClassName?: string;
};

/** Editorial section header: italic index numeral, rule, eyebrow and display title. */
export function SectionHeading({ id, index, eyebrow, title, tone = "light", className, titleClassName }: Props) {
  return (
    <div className={className}>
      <p className="flex items-center gap-4">
        <span className={cn("num text-[1.7rem] leading-none font-semibold", indexColor[tone])}>{index}</span>
        <span aria-hidden className={cn("h-px w-10", lineColor[tone])} />
        <span className={cn("eyebrow", eyebrowColor[tone])}>{eyebrow}</span>
      </p>
      <h2 id={id} className={cn("t-title mt-6", titleClassName)}>
        <Emphasis text={title} />
      </h2>
    </div>
  );
}
