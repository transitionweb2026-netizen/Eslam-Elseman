"use client";

import { Check, ChevronDown, Copy, ShieldCheck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useId, useRef, useState, type FormEvent } from "react";
import type { Dictionary } from "@/content/dictionaries/ar";
import { BladeButton } from "@/components/ui/blade-button";
import { cn } from "@/lib/cn";

type Labels = Dictionary["contact"]["form"];
type TimeKey = keyof Labels["times"];

type Props = {
  labels: Labels;
  services: { id: string; label: string; group: string }[];
  /** Clinic WhatsApp number (digits only). While null, the message can only be copied. */
  whatsapp: string | null;
};

const TIMES: TimeKey[] = ["any", "morning", "evening"];

/** Convert Arabic-Indic and Persian digits so phone validation accepts them. */
const toLatinDigits = (value: string) =>
  value
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

const fieldClass =
  "mt-2 block w-full rounded-none border-0 border-b border-ink-3 bg-transparent px-0 py-3 text-base text-ivory placeholder:text-mist/45 transition-[border-color,box-shadow] duration-300 focus:border-lemon focus:shadow-[0_1px_0_0_var(--color-lemon)] focus:outline-none aria-invalid:border-[#ff9d7a]";

/**
 * Booking form. "Discuss this procedure" links open the contact page with
 * ?service=<id>, which pre-selects the reason for the visit. The URL is read
 * inside Suspense so the static HTML keeps the default form.
 */
export function AppointmentForm(props: Props) {
  return (
    <Suspense fallback={<FormView {...props} initialService="general" />}>
      <FormFromUrl {...props} />
    </Suspense>
  );
}

function FormFromUrl(props: Props) {
  const requested = useSearchParams().get("service");
  const initialService = requested && props.services.some((s) => s.id === requested) ? requested : "general";
  return <FormView key={initialService} {...props} initialService={initialService} />;
}

function FormView({ labels, services, whatsapp, initialService }: Props & { initialService: string }) {
  const uid = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const [service, setService] = useState(initialService);
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [result, setResult] = useState<{ message: string; sent: boolean } | null>(null);
  const [copied, setCopied] = useState(false);

  const groups = Array.from(new Set(services.map((s) => s.group)));

  function serviceLabel(id: string) {
    if (id === "general") return labels.general;
    if (id === "other") return labels.other;
    return services.find((s) => s.id === id)?.label ?? labels.general;
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const phone = toLatinDigits(String(data.get("phone") ?? "").trim());
    const digits = phone.replace(/\D/g, "");
    const notes = String(data.get("notes") ?? "").trim();
    const rawTime = String(data.get("time") ?? "any");
    const time: TimeKey = rawTime in labels.times ? (rawTime as TimeKey) : "any";

    const nextErrors: typeof errors = {};
    if (name.length < 2) nextErrors.name = labels.errors.name;
    if (digits.length < 8 || digits.length > 15) nextErrors.phone = labels.errors.phone;
    setErrors(nextErrors);
    if (nextErrors.name) return nameRef.current?.focus();
    if (nextErrors.phone) return phoneRef.current?.focus();

    const m = labels.message;
    const lines = [
      m.intro,
      "",
      `${m.name}: ${name}`,
      `${m.phone}: ${phone}`,
      `${m.service}: ${serviceLabel(service)}`,
      `${m.time}: ${labels.times[time]}`,
    ];
    if (notes) lines.push(`${m.notes}: ${notes}`);
    const message = lines.join("\n");

    let sent = false;
    if (whatsapp) {
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
      sent = true;
    }
    setCopied(false);
    setResult({ message, sent });
  }

  async function copyMessage() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const errorId = (field: string) => `${uid}-${field}-error`;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      aria-labelledby={`${uid}-title`}
      className="tone-dark relative p-6 text-ivory sm:p-10 lg:p-12"
    >
      <div className="flex items-center justify-between gap-4">
        <h3 id={`${uid}-title`} className="font-display text-2xl font-semibold sm:text-3xl">
          {labels.title}
        </h3>
        <span aria-hidden className="eyebrow-latin text-gold/70">
          Booking
        </span>
      </div>

      <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-mist">{labels.name}</span>
          <input
            ref={nameRef}
            name="name"
            type="text"
            autoComplete="name"
            required
            placeholder={labels.namePlaceholder}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? errorId("name") : undefined}
            className={fieldClass}
          />
          {errors.name && (
            <span id={errorId("name")} className="mt-2 block text-xs text-[#ff9d7a]">
              {errors.name}
            </span>
          )}
        </label>

        <label className="block">
          <span className="text-xs font-medium text-mist">{labels.phone}</span>
          <input
            ref={phoneRef}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            dir="ltr"
            required
            placeholder={labels.phonePlaceholder}
            aria-invalid={errors.phone ? true : undefined}
            aria-describedby={errors.phone ? errorId("phone") : undefined}
            className={cn(fieldClass, "rtl:text-right")}
          />
          {errors.phone && (
            <span id={errorId("phone")} className="mt-2 block text-xs text-[#ff9d7a]">
              {errors.phone}
            </span>
          )}
        </label>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-mist">{labels.service}</span>
          <span className="relative block">
            <select
              name="service"
              value={service}
              onChange={(event) => setService(event.target.value)}
              className={cn(fieldClass, "cursor-pointer appearance-none pe-8 [&_optgroup]:bg-ink [&_option]:bg-ink")}
            >
              <option value="general">{labels.general}</option>
              {groups.map((group) => (
                <optgroup key={group} label={group}>
                  {services
                    .filter((s) => s.group === group)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                </optgroup>
              ))}
              <option value="other">{labels.other}</option>
            </select>
            <ChevronDown aria-hidden className="pointer-events-none absolute end-0 top-1/2 size-4 -translate-y-1/2 text-gold" />
          </span>
        </label>

        <fieldset className="sm:col-span-2">
          <legend className="text-xs font-medium text-mist">{labels.time}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {TIMES.map((key) => (
              <label key={key} className="relative">
                <input type="radio" name="time" value={key} defaultChecked={key === "any"} className="peer sr-only" />
                <span className="block cursor-pointer border border-ink-3 px-4 py-2 text-sm text-ivory transition-colors duration-300 peer-checked:border-lemon peer-checked:bg-lemon peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lemon hover:border-gold">
                  {labels.times[key]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block sm:col-span-2">
          <span className="text-xs font-medium text-mist">{labels.notes}</span>
          <textarea
            name="notes"
            rows={3}
            placeholder={labels.notesPlaceholder}
            className={cn(fieldClass, "resize-y")}
          />
        </label>
      </div>

      <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <BladeButton type="submit" size="lg" className="sm:shrink-0 sm:whitespace-nowrap">
          {labels.submit}
        </BladeButton>
        <p className="flex max-w-xs items-start gap-2 text-xs leading-relaxed text-mist">
          <ShieldCheck aria-hidden className="mt-0.5 size-4 flex-none text-gold" strokeWidth={1.7} />
          {labels.privacy}
        </p>
      </div>

      <div role="status" aria-live="polite">
        {result && (
          <div className="anim-fade mt-8 border border-dashed border-lemon/50 bg-ink-2 p-5">
            <p className="flex items-center gap-2 font-semibold text-lemon">
              <Check aria-hidden className="size-4" strokeWidth={2.2} />
              {labels.ready}
            </p>
            <p className="mt-2 text-sm text-mist">{result.sent ? labels.opened : labels.pendingChannel}</p>
            <pre className="mt-4 max-h-52 overflow-auto bg-ink p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-ivory/90">
              {result.message}
            </pre>
            <button
              type="button"
              onClick={copyMessage}
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-lemon underline-offset-4 hover:underline"
            >
              {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
              {copied ? labels.copied : labels.copy}
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
