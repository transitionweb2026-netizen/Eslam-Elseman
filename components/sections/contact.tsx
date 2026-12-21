import { Clock, Mail, MapPin, MessageCircle, Phone, Siren } from "lucide-react";
import type { ReactNode } from "react";
import { clinic } from "@/content/doctor";
import { serviceCategories, services } from "@/content/services";
import { Pending } from "@/components/ui/pending";
import { SectionHeading } from "@/components/ui/section-heading";
import { Slab } from "@/components/ui/slab";
import { anchors } from "@/lib/site";
import { AppointmentForm } from "./appointment-form";
import type { IndexedSectionProps } from "./types";

/** Contact page: clinic details, emergency note and the booking form. */
export function Contact({ locale, t, index }: IndexedSectionProps) {
  const c = t.contact;
  const pending = <Pending label={t.pending.short} />;

  const details: { icon: ReactNode; label: string; value: ReactNode }[] = [
    {
      icon: <Phone className="size-[18px]" strokeWidth={1.7} />,
      label: c.details.phone,
      value: clinic.phone ? (
        <a href={`tel:${clinic.phone.replace(/\s/g, "")}`} dir="ltr" className="hover:underline">
          {clinic.phone}
        </a>
      ) : (
        pending
      ),
    },
    {
      icon: <MessageCircle className="size-[18px]" strokeWidth={1.7} />,
      label: c.details.whatsapp,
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
      label: c.details.address,
      value: clinic.address ? clinic.address[locale] : pending,
    },
    {
      icon: <Clock className="size-[18px]" strokeWidth={1.7} />,
      label: c.details.hours,
      value: clinic.hours ? clinic.hours[locale] : pending,
    },
    {
      icon: <Mail className="size-[18px]" strokeWidth={1.7} />,
      label: c.details.email,
      value: clinic.email ? (
        <a href={`mailto:${clinic.email}`} className="hover:underline">
          {clinic.email}
        </a>
      ) : (
        pending
      ),
    },
  ];

  const categoryLabel = Object.fromEntries(serviceCategories.map((cat) => [cat.id, cat.label[locale]]));
  const serviceOptions = services.map((service) => ({
    id: service.id,
    label: service.name[locale],
    group: categoryLabel[service.category],
  }));

  return (
    <section id={anchors.booking} aria-labelledby="contact-title" className="tone-gold relative isolate overflow-clip bg-gold text-ink">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="brushed absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(45%_60%_at_10%_90%,rgb(255_243_132/0.55),transparent_70%)] rtl:bg-[radial-gradient(45%_60%_at_90%_90%,rgb(255_243_132/0.55),transparent_70%)]" />
      </div>

      <div className="shell grid gap-14 py-24 lg:grid-cols-12 lg:gap-x-14 lg:py-32">
        <div className="lg:col-span-5">
          <SectionHeading id="contact-title" index={index} eyebrow={c.eyebrow} title={c.title} tone="gold" />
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
                <p className="font-semibold">{c.emergency.title}</p>
                <p className="mt-1 text-sm text-ink/85">{c.emergency.text}</p>
              </div>
            </Slab>
          </div>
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
            <AppointmentForm labels={c.form} services={serviceOptions} whatsapp={clinic.whatsapp} />
          </Slab>
        </div>
      </div>
    </section>
  );
}
