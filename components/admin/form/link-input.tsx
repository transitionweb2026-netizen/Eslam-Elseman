"use client";

import { useState } from "react";
import type { Localized } from "@/content/types";
import { useAdmin } from "../provider";

/** Places on the website that buttons usually lead to. Stored without a language. */
const places: { value: string; label: Localized }[] = [
  { value: "/contact#booking", label: { ar: "نموذج الحجز", en: "Booking form" } },
  { value: "/", label: { ar: "الرئيسية", en: "Home" } },
  { value: "/about", label: { ar: "عن الدكتور", en: "About" } },
  { value: "/services", label: { ar: "الخدمات", en: "Services" } },
  { value: "/services#procedures", label: { ar: "الخدمات: قائمة الإجراءات", en: "Services: procedure list" } },
  { value: "/videos", label: { ar: "الفيديوهات", en: "Videos" } },
  { value: "/articles", label: { ar: "المقالات", en: "Articles" } },
  { value: "/contact", label: { ar: "التواصل", en: "Contact" } },
  { value: "/contact#faq", label: { ar: "التواصل: الأسئلة الشائعة", en: "Contact: FAQ" } },
];
const CUSTOM = "custom";

type Props = {
  aria: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean };
  value: string;
  onChange: (value: string) => void;
};

/** Chooses a page of the website, or any other address. */
export function LinkInput({ aria, value, onChange }: Props) {
  const { tr, pick } = useAdmin();
  const known = value === "" || places.some((place) => place.value === value);
  const [custom, setCustom] = useState(!known);
  const showInput = custom || !known;
  return (
    <div className="space-y-2">
      <select
        {...(showInput ? { "aria-label": tr("نوع الوجهة", "Kind of destination") } : aria)}
        value={showInput ? CUSTOM : value}
        onChange={(event) => {
          const next = event.target.value;
          setCustom(next === CUSTOM);
          if (next !== CUSTOM) onChange(next);
        }}
        className="adm-input"
      >
        <option value="">{tr("بدون رابط", "No link")}</option>
        {places.map((place) => (
          <option key={place.value} value={place.value}>
            {pick(place.label)}
          </option>
        ))}
        <option value={CUSTOM}>{tr("رابط آخر…", "Another address…")}</option>
      </select>
      {showInput && (
        <input {...aria} value={value} dir="ltr" placeholder="https://… /articles/… #section" onChange={(event) => onChange(event.target.value)} className="adm-input" />
      )}
    </div>
  );
}
