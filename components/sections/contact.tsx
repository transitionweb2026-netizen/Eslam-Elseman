import { Clock, Mail, MapPin, MessageCircle, Phone, Siren } from "lucide-react";
import type { ReactNode } from "react";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { AppointmentForm } from "./appointment-form";
import type { SectionProps } from "./types";

/** Contact page: clinic details, emergency note and the booking form. */
export function Contact({ site, data: c, id, index }: SectionProps<"contact_booking">) {
  const { t, clinic, settings } = site;
  const pending = <Pending label={t.pending.short} />;

  const details: { icon: ReactNode; label: string; value: ReactNode }[] = [
    {
      icon: <Phone className="size-[18px]" strokeWidth={1.7} />,
      label: t.contact.phone,
      value: clinic.phones.length ? (
        <span className="flex flex-col items-start gap-1">
          {clinic.phones.map((phone) => (
            <a key={phone} href={`tel:${phone.replace(/[^+\d]/g, "")}`} dir="ltr" className="hover:underline">
              {phone}
            </a>
          ))}
        </span>
      ) : (
        pending
      ),
    },
    {
      icon: <MessageCircle className="size-[18px]" strokeWidth={1.7} />,
      label: t.contact.whatsapp,
      value: clinic.whatsapp ? (
        <a href={`https://wa.me/${clinic.whatsapp}`} dir="ltr" className="hover:underline" target="_blank" rel="noopener noreferrer">
          +{clinic.whatsapp}
        </a>
      ) : (
        pending
      ),
    },
    {
      icon: <MapPin className="size-[18px]" strokeWidth={1.7} />,
      label: t.contact.address,
      value: clinic.address ? <span className="whitespace-pre-line">{clinic.address}</span> : pending,
    },
    {
      icon: <Clock className="size-[18px]" strokeWidth={1.7} />,
      label: t.contact.hours,
      value: clinic.hours ? <span className="whitespace-pre-line">{clinic.hours}</span> : pending,
    },
    {
      icon: <Mail className="size-[18px]" strokeWidth={1.7} />,
      label: t.contact.email,
      value: clinic.email ? (
        <a href={`mailto:${clinic.email}`} className="hover:underline">
          {clinic.email}
        </a>
      ) : (
        pending
      ),
    },
  ];

  const serviceOptions = site.services.map((service) => ({ id: service.id, label: service.name, group: service.categoryLabel }));

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="tone-gold relative isolate overflow-clip bg-gold text-ink">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="brushed absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_10%_90%,rgb(255_243_132/0.55),transparent_70%)] rtl:bg-[radial-gradient(45%_60%_at_90%_90%,rgb(255_243_132/0.55),transparent_70%)]" />
      </div>

      <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:gap-x-14 lg:py-32">
        <div className="lg:col-span-5">
          <SectionHeading id={`${id}-title`} index={index} eyebrow={c.eyebrow} title={c.title} tone="gold" />
          <p className="mt-6 max-w-md text-lg text-ink/85">{c.intro}</p>

          <ul className="mt-10 divide-y divide-ink/15 border-y border-ink/15">
            {details.map((row) => (
              <li key={row.label} className="flex items-center gap-4 py-4">
                <span aria-hidden className="cut-blade grid size-11 flex-none place-items-center bg-ink text-lemon [--cut:8px]">
                  {row.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-ink/80">{row.label}</p>
                  <div className="mt-1 font-semibold">{row.value}</div>
                </div>
              </li>
            ))}
          </ul>

          {c.emergency_title && (
          <div role="note" className="mt-10">
            <Slab
              shape="blade"
              skin="lemon"
              tilt={7}
              className="h-auto [--cut:14px] [--depth:26px] [--side:1]"
              faceClassName="bg-lemon"
              contentClassName="flex-row gap-4 p-6"
            >
              <Siren aria-hidden className="mt-0.5 size-6 flex-none text-ink" strokeWidth={1.6} />
              <div>
                <p className="font-semibold">{c.emergency_title}</p>
                <p className="mt-1 text-sm text-ink/85">{c.emergency_text}</p>
              </div>
            </Slab>
          </div>
          )}
        </div>

        <div className="[--side:-0.8] lg:col-span-7">
          {/* No pointer tilt here: a form has to hold still while it is being filled in */}
          <Slab
            shape="blade"
            skin="gild"
            tilt={0}
            className="h-auto [--cut:32px] [--depth:60px]"
            faceClassName="grain bg-ink"
          >
            {settings.booking.enabled ? (
              <AppointmentForm
                locale={site.locale}
                labels={t.form}
                services={serviceOptions}
                save={settings.booking.save}
                whatsapp={settings.booking.whatsapp ? clinic.whatsapp : null}
              />
            ) : (
              <p className="tone-dark p-8 text-lg text-ivory sm:p-12">{t.form.off}</p>
            )}
          </Slab>
        </div>
      </div>
    </section>
  );
}
