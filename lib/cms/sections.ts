import type { Localized } from "@/content/types";
import type { PageKey } from "@/lib/site";
import {
  area,
  image,
  lines,
  link,
  list,
  number,
  plain,
  ref,
  refs,
  select,
  text,
  title,
  toggle,
  type Fields,
  type FieldValues,
} from "./fields";

/**
 * Section types of the website. Each one is an existing visual component with its
 * own fields; the admin edits the fields, never the layout.
 */

export type Surface = "ivory" | "bone" | "lemon" | "gold" | "ink";

/** Tailwind background of each surface. */
export const surfaceClass: Record<Surface, string> = {
  ivory: "bg-ivory",
  bone: "bg-bone",
  lemon: "bg-lemon",
  gold: "bg-gold",
  ink: "bg-ink",
};

export const surfaceLabels: Record<Surface, Localized> = {
  ivory: { ar: "عاجي", en: "Ivory" },
  bone: { ar: "بيج", en: "Bone" },
  lemon: { ar: "ليموني", en: "Lemon" },
  gold: { ar: "ذهبي", en: "Gold" },
  ink: { ar: "داكن", en: "Charcoal" },
};

export type SectionDefinition<F extends Fields = Fields> = {
  label: Localized;
  /** What the section shows, for the "add section" list. */
  about: Localized;
  /** Anchor on the page; a second section of the same type gets "-2". */
  anchor: string;
  fields: F;
  /** Backgrounds the design supports; the first is the default. */
  surfaces: readonly [Surface, ...Surface[]];
  /** Gets a running number in its heading. */
  numbered: boolean;
  /** Always first and never removed: the header sits on it and it holds the page's h1. */
  fixed?: boolean;
  /** Pages it can be added to (default: all). */
  pages?: readonly PageKey[];
  /** At most one per page. */
  single?: boolean;
  /** Content managed elsewhere that this section displays: [label, admin path]. */
  source?: { label: Localized; href: string };
};

const define = <const F extends Fields>(definition: SectionDefinition<F>) => definition;

const heading = {
  eyebrow: text("السطر الصغير فوق العنوان", "Small line above the title", { max: 80 }),
  title: title("العنوان", "Title"),
};
const intro = { intro: area("النص التعريفي", "Introduction", { max: 600 }) };

const statFields = {
  source: select(
    "مصدر الرقم",
    "Where the number comes from",
    [
      { value: "manual", label: { ar: "أكتبه بنفسي", en: "I type it" } },
      { value: "services", label: { ar: "عدد الإجراءات المنشورة", en: "Number of published procedures" } },
      { value: "specialties", label: { ar: "عدد التخصصات", en: "Number of specialties" } },
      { value: "steps", label: { ar: "عدد خطوات رحلة المريض", en: "Steps in the patient journey" } },
      { value: "years", label: { ar: "سنوات الخبرة (من ملف الدكتور)", en: "Years of experience (doctor profile)" } },
    ],
    { half: true },
  ),
  value: plain("الرقم", "Number", { max: 12, half: true, when: { field: "source", is: ["manual"] } }),
  label: text("الوصف", "Label", { max: 80 }),
};
const stats = list(
  "الأرقام",
  "Numbers",
  { ar: "رقم", en: "Number" },
  statFields,
  {
    max: 6,
    help: {
      ar: "اكتب أرقاماً حقيقية فقط. الرقم الذي ليس له قيمة لا يظهر على الموقع.",
      en: "Only enter figures that are true. A number without a value is not shown on the site.",
    },
  },
);
const titledItem = {
  title: text("العنوان", "Title", { max: 120, required: true }),
  text: area("النص", "Text", { max: 600 }),
};

export const sectionTypes = {
  home_hero: define({
    label: { ar: "هيرو الصفحة الرئيسية", en: "Home hero" },
    about: { ar: "صورة كاملة العرض وعنوان كبير ولوحة التواصل", en: "Full-width photo, large title and the contact panel" },
    anchor: "top",
    surfaces: ["ink"],
    numbered: false,
    fixed: true,
    single: true,
    pages: ["home"],
    fields: {
      image: image("صورة الغلاف", "Cover photo", { shape: "wide" }),
      eyebrow: text("السطر الصغير فوق العنوان", "Small line above the title", { max: 80 }),
      line1: title("العنوان: السطر الأول", "Title: first line", { half: true }),
      line2: title("العنوان: السطر الثاني", "Title: second line", { half: true }),
      lead: area("النص", "Text", { max: 600 }),
      primary_label: text("نص الزر الرئيسي", "Main button text", { max: 60, half: true }),
      primary_href: link("وجهة الزر الرئيسي", "Main button destination", { half: true }),
      secondary_label: text("نص الرابط الثاني", "Second link text", { max: 60, half: true }),
      secondary_href: link("وجهة الرابط الثاني", "Second link destination", { half: true }),
      show_dock: toggle("إظهار لوحة الأرقام والسوشيال ميديا", "Show the panel with numbers and social media"),
      ports: list("النقاط أسفل الهيرو", "Points under the hero", { ar: "نقطة", en: "Point" }, titledItem, { max: 3 }),
      rail: text("النص الرأسي على الجانب", "Vertical line at the side", { max: 120 }),
    },
  }),
  page_hero: define({
    label: { ar: "هيرو الصفحة", en: "Page hero" },
    about: { ar: "صورة كاملة العرض وعنوان الصفحة ولوحة التواصل", en: "Full-width photo, page title and the contact panel" },
    anchor: "top",
    surfaces: ["ink"],
    numbered: false,
    fixed: true,
    single: true,
    pages: ["about", "services", "videos", "articles", "contact"],
    fields: {
      image: image("صورة الغلاف", "Cover photo", { shape: "wide" }),
      heading: title("العنوان", "Title"),
      lead: area("النص", "Text", { max: 600 }),
      show_dock: toggle("إظهار لوحة الأرقام والسوشيال ميديا", "Show the panel with numbers and social media"),
    },
  }),
  about_intro: define({
    label: { ar: "تعريف بالدكتور", en: "About introduction" },
    about: { ar: "نص تعريفي مع البطاقة المهنية أو صورة الدكتور", en: "Introduction with the profile card or the portrait" },
    anchor: "about",
    surfaces: ["ivory", "bone"],
    numbered: true,
    source: { label: { ar: "ملف الدكتور", en: "Doctor profile" }, href: "/admin/doctor" },
    fields: {
      variant: select("الشكل", "Layout", [
        { value: "summary", label: { ar: "مع البطاقة المهنية", en: "With the profile card" } },
        { value: "profile", label: { ar: "مع السيرة وصورة الدكتور", en: "With the biography and portrait" } },
      ]),
      ...heading,
      lead: area("النص", "Text"),
      link_label: text("نص الرابط", "Link text", { max: 60, half: true, when: { field: "variant", is: ["summary"] } }),
      link_href: link("وجهة الرابط", "Link destination", { half: true, when: { field: "variant", is: ["summary"] } }),
    },
  }),
  specialty_panels: define({
    label: { ar: "كروت التخصصات الكبيرة", en: "Large specialty cards" },
    about: { ar: "كارت لكل فرع جراحي، وتحته مجالات الرعاية", en: "One large card per discipline, then the areas of care" },
    anchor: "specialties",
    surfaces: ["ivory", "bone"],
    numbered: true,
    source: { label: { ar: "التخصصات", en: "Specialties" }, href: "/admin/specialties" },
    fields: {
      ...heading,
      ...intro,
      panels: list(
        "الكروت",
        "Cards",
        { ar: "كارت", en: "Card" },
        {
          image: image("الصورة", "Image", { shape: "wide" }),
          tag: text("الشارة", "Tag", { max: 60 }),
          title: text("العنوان", "Title", { max: 120, required: true }),
          body: area("النص", "Text", { max: 800 }),
          points: lines("النقاط", "Points", { max: 8, itemMax: 120 }),
          link_label: text("نص الرابط", "Link text", { max: 60, half: true }),
          link_href: link("وجهة الرابط", "Link destination", { half: true }),
        },
        { max: 4 },
      ),
      show_areas: toggle("إظهار مجالات الرعاية تحت الكروت", "Show the areas of care under the cards"),
      areas_eyebrow: text("مجالات الرعاية: السطر الصغير", "Areas of care: small line", { max: 80, when: { field: "show_areas", is: [true] } }),
      areas_title: title("مجالات الرعاية: العنوان", "Areas of care: title", { when: { field: "show_areas", is: [true] } }),
      areas_intro: area("مجالات الرعاية: النص", "Areas of care: text", { max: 600, when: { field: "show_areas", is: [true] } }),
    },
  }),
  specialty_areas: define({
    label: { ar: "كروت مجالات الرعاية", en: "Specialty cards" },
    about: { ar: "كارت لكل تخصص بإجراءاته", en: "One card per specialty with its procedures" },
    anchor: "specialties",
    surfaces: ["ivory", "bone"],
    numbered: true,
    source: { label: { ar: "التخصصات", en: "Specialties" }, href: "/admin/specialties" },
    fields: { ...heading, ...intro },
  }),
  featured_services: define({
    label: { ar: "إجراءات مختارة", en: "Selected procedures" },
    about: { ar: "الإجراءات التي تختارها، ولكل واحد نافذة تفاصيل", en: "Procedures you choose, each with its details popup" },
    anchor: "featured-procedures",
    surfaces: ["bone", "ivory"],
    numbered: true,
    source: { label: { ar: "الخدمات", en: "Services" }, href: "/admin/services" },
    fields: {
      ...heading,
      ...intro,
      link_label: text("نص الرابط", "Link text", { max: 60, half: true }),
      link_href: link("وجهة الرابط", "Link destination", { half: true }),
      services: refs("الإجراءات المعروضة بالترتيب", "Procedures shown, in order", "service", { max: 12 }),
    },
  }),
  services_index: define({
    label: { ar: "كل الإجراءات", en: "Services grid" },
    about: { ar: "كل الإجراءات المنشورة مع الفلتر", en: "Every published procedure, with the filter" },
    anchor: "procedures",
    surfaces: ["bone"],
    numbered: true,
    single: true,
    source: { label: { ar: "الخدمات", en: "Services" }, href: "/admin/services" },
    fields: {
      ...heading,
      ...intro,
      tab: text("نص اللسان الجانبي", "Folder tab text", { max: 40 }),
      show_notice: toggle("إظهار تنبيه «قائمة استرشادية» لو فيه إجراء غير مؤكد", "Show the “indicative list” notice while a procedure is unconfirmed"),
      help_image: image("صورة كارت المساعدة", "Help card image", { shape: "wide" }),
      help_title: text("كارت المساعدة: العنوان", "Help card: title", { max: 160 }),
      help_text: area("كارت المساعدة: النص", "Help card: text", { max: 400 }),
      help_label: text("كارت المساعدة: نص الزر", "Help card: button text", { max: 60, half: true }),
      help_href: link("كارت المساعدة: وجهة الزر", "Help card: button destination", { half: true }),
    },
  }),
  why_choose: define({
    label: { ar: "لماذا الدكتور", en: "Why choose the doctor" },
    about: { ar: "مبادئ مرقمة مع صورة وأرقام", en: "Numbered principles with a photo and figures" },
    anchor: "why",
    surfaces: ["lemon"],
    numbered: true,
    fields: {
      ...heading,
      ...intro,
      image: image("الصورة", "Image", { shape: "wide" }),
      stats,
      items: list("المبادئ", "Principles", { ar: "مبدأ", en: "Principle" }, titledItem, { max: 8 }),
    },
  }),
  testimonials: define({
    label: { ar: "تجارب المرضى", en: "Testimonials" },
    about: { ar: "التجارب المعتمدة بموافقة المريض فقط", en: "Only testimonials approved with the patient’s consent" },
    anchor: "testimonials",
    surfaces: ["ink", "ivory", "bone"],
    numbered: true,
    source: { label: { ar: "تجارب المرضى", en: "Testimonials" }, href: "/admin/testimonials" },
    fields: {
      layout: select("الشكل", "Layout", [
        { value: "mixed", label: { ar: "مكتوبة وفيديو", en: "Written and video" } },
        { value: "written", label: { ar: "مكتوبة", en: "Written" } },
        { value: "video", label: { ar: "فيديو", en: "Video" } },
      ]),
      ...heading,
      ...intro,
      show_samples: toggle("ملء الأماكن الفارغة بعينات مؤقتة", "Fill empty places with temporary samples", {
        initial: false,
        help: {
          ar: "العينات نصوص مؤقتة وليست لمرضى حقيقيين، وعليها شارة «نص تجريبي». أوقفها قبل إطلاق الموقع.",
          en: "Samples are temporary texts, not real patients, and carry a “sample” label. Turn this off before launch.",
        },
      }),
    },
  }),
  education: define({
    label: { ar: "أسئلة شائعة ومقالات", en: "FAQ and article previews" },
    about: { ar: "لوحة أسئلة ولوحة مقالات متماثلتان", en: "Two matching panels: questions and articles" },
    anchor: "education",
    surfaces: ["bone", "ivory"],
    numbered: true,
    source: { label: { ar: "الأسئلة الشائعة", en: "FAQs" }, href: "/admin/faqs" },
    fields: {
      ...heading,
      ...intro,
      faq_title: text("عنوان لوحة الأسئلة", "Questions panel title", { max: 80 }),
      faq_label: text("نص رابط الأسئلة", "Questions link text", { max: 60, half: true }),
      faq_href: link("وجهة رابط الأسئلة", "Questions link destination", { half: true }),
      articles_title: text("عنوان لوحة المقالات", "Articles panel title", { max: 80 }),
      articles_label: text("نص رابط المقالات", "Articles link text", { max: 60, half: true }),
      articles_href: link("وجهة رابط المقالات", "Articles link destination", { half: true }),
      articles_count: number("عدد المقالات", "Number of articles", { min: 1, max: 6 }),
    },
  }),
  cta: define({
    label: { ar: "دعوة للحجز", en: "Call to action" },
    about: { ar: "كارت ختامي بزر الحجز", en: "Closing card with the booking button" },
    anchor: "cta",
    surfaces: ["ivory", "bone"],
    numbered: false,
    fields: {
      image: image("الصورة", "Image", { shape: "wide" }),
      eyebrow: text("السطر الصغير (فارغ = اسم الدكتور)", "Small line (empty = doctor’s name)", { max: 80 }),
      title: title("العنوان", "Title"),
      text: area("النص", "Text", { max: 400 }),
      primary_label: text("نص الزر", "Button text", { max: 60, half: true }),
      primary_href: link("وجهة الزر", "Button destination", { half: true }),
      secondary_label: text("نص الرابط الثاني", "Second link text", { max: 60, half: true }),
      secondary_href: link("وجهة الرابط الثاني", "Second link destination", { half: true }),
    },
  }),
  image_gallery: define({
    label: { ar: "معرض صور", en: "Image gallery" },
    about: { ar: "صور طولية مرقمة بعناوين", en: "Numbered upright photos with captions" },
    anchor: "care-pathway",
    surfaces: ["ink"],
    numbered: true,
    fields: {
      ...heading,
      ...intro,
      items: list(
        "الصور",
        "Photos",
        { ar: "صورة", en: "Photo" },
        { image: image("الصورة", "Image", { shape: "portrait", required: true }), ...titledItem },
        { max: 12 },
      ),
    },
  }),
  credentials: define({
    label: { ar: "السجل المهني", en: "Professional record" },
    about: { ar: "كروت المؤهلات والعضويات وأماكن العمل والخبرة", en: "Cards for qualifications, memberships, hospitals and experience" },
    anchor: "credentials",
    surfaces: ["bone", "ivory"],
    numbered: true,
    single: true,
    source: { label: { ar: "ملف الدكتور", en: "Doctor profile" }, href: "/admin/doctor" },
    fields: { ...heading, ...intro },
  }),
  journey: define({
    label: { ar: "رحلة المريض", en: "Patient journey" },
    about: { ar: "خطوات مرقمة على خط زمني", en: "Numbered steps on a timeline" },
    anchor: "journey",
    surfaces: ["ink"],
    numbered: true,
    fields: {
      ...heading,
      ...intro,
      steps: list("الخطوات", "Steps", { ar: "خطوة", en: "Step" }, titledItem, { max: 5 }),
      cta_label: text("نص الزر", "Button text", { max: 60, half: true }),
      cta_href: link("وجهة الزر", "Button destination", { half: true }),
    },
  }),
  featured_video: define({
    label: { ar: "الفيديو المميز", en: "Featured video" },
    about: { ar: "فيديو واحد كبير مع وصفه", en: "One large video with its description" },
    anchor: "featured",
    surfaces: ["ivory", "bone"],
    numbered: false,
    source: { label: { ar: "الفيديوهات", en: "Videos" }, href: "/admin/videos" },
    fields: {
      eyebrow: text("السطر الصغير", "Small line", { max: 80 }),
      video: ref("الفيديو (فارغ = الفيديو المميز أو الأول)", "Video (empty = the featured or first one)", "video"),
      show_channel: toggle("إظهار صندوق قناة الفيديو", "Show the video channel box"),
      channel_title: text("عنوان صندوق القناة", "Channel box title", { max: 80, when: { field: "show_channel", is: [true] } }),
      channel_text: area("نص صندوق القناة", "Channel box text", { max: 300, when: { field: "show_channel", is: [true] } }),
    },
  }),
  video_gallery: define({
    label: { ar: "معرض الفيديو", en: "Video gallery" },
    about: { ar: "كروت فيديو طولية 9:16", en: "Vertical 9:16 video cards" },
    anchor: "library",
    surfaces: ["bone", "ivory"],
    numbered: true,
    source: { label: { ar: "الفيديوهات", en: "Videos" }, href: "/admin/videos" },
    fields: {
      ...heading,
      ...intro,
      show_filter: toggle("إظهار الفلتر حسب الموضوع", "Show the topic filter"),
      limit: number("أقصى عدد (فارغ = الكل)", "Maximum shown (empty = all)", { min: 1, max: 60 }),
    },
  }),
  featured_article: define({
    label: { ar: "المقال المميز", en: "Featured article" },
    about: { ar: "مقال واحد في كارت كبير", en: "One article in a large card" },
    anchor: "featured",
    surfaces: ["ivory", "bone"],
    numbered: false,
    source: { label: { ar: "المقالات", en: "Articles" }, href: "/admin/articles" },
    fields: {
      eyebrow: text("السطر الصغير", "Small line", { max: 80 }),
      article: ref("المقال (فارغ = المقال المميز أو الأحدث)", "Article (empty = the featured or latest one)", "article"),
    },
  }),
  article_library: define({
    label: { ar: "مكتبة المقالات", en: "Article previews" },
    about: { ar: "كروت المقالات مع الفلتر", en: "Article cards with the topic filter" },
    anchor: "library",
    surfaces: ["bone", "ivory"],
    numbered: true,
    source: { label: { ar: "المقالات", en: "Articles" }, href: "/admin/articles" },
    fields: {
      ...heading,
      ...intro,
      show_filter: toggle("إظهار الفلتر حسب الموضوع", "Show the topic filter"),
      limit: number("أقصى عدد (فارغ = الكل)", "Maximum shown (empty = all)", { min: 1, max: 60 }),
    },
  }),
  editorial_standards: define({
    label: { ar: "معايير الكتابة", en: "Editorial standards" },
    about: { ar: "نقاط مرقمة على خط", en: "Numbered points on a line" },
    anchor: "standards",
    surfaces: ["ivory", "bone"],
    numbered: true,
    fields: {
      ...heading,
      items: list("النقاط", "Points", { ar: "نقطة", en: "Point" }, titledItem, { max: 8 }),
    },
  }),
  contact_booking: define({
    label: { ar: "بيانات التواصل ونموذج الحجز", en: "Contact information and booking form" },
    about: { ar: "بيانات العيادة ونموذج طلب الموعد", en: "Clinic details and the appointment form" },
    anchor: "booking",
    surfaces: ["gold"],
    numbered: true,
    single: true,
    source: { label: { ar: "الإعدادات", en: "Settings" }, href: "/admin/settings" },
    fields: {
      ...heading,
      ...intro,
      emergency_title: text("تنبيه الطوارئ: العنوان", "Emergency note: title", { max: 80 }),
      emergency_text: area("تنبيه الطوارئ: النص", "Emergency note: text", { max: 400 }),
    },
  }),
  visit_info: define({
    label: { ar: "زيارة العيادة", en: "Visiting the clinic" },
    about: { ar: "الخريطة والعنوان وما تحضره معك", en: "Map, address and what to bring" },
    anchor: "visit",
    surfaces: ["bone", "ivory"],
    numbered: true,
    source: { label: { ar: "الإعدادات", en: "Settings" }, href: "/admin/settings" },
    fields: {
      ...heading,
      image: image("الصورة", "Image", { shape: "wide" }),
      map_label: text("شارة الخريطة", "Map tag", { max: 40 }),
      map_button: text("نص زر الخريطة", "Map button text", { max: 60, half: true }),
      map_pending: text("النص لو الخريطة لم تُضف", "Text while the map is missing", { half: true }),
      bring_title: text("كارت ما تحضره: العنوان", "What to bring: title", { max: 80 }),
      bring_items: lines("كارت ما تحضره: القائمة", "What to bring: list", { max: 10, itemMax: 160 }),
      arrive_title: text("كارت يوم الزيارة: العنوان", "On the day: title", { max: 80 }),
      arrive_text: area("كارت يوم الزيارة: النص", "On the day: text", { max: 400 }),
    },
  }),
  faq: define({
    label: { ar: "الأسئلة الشائعة", en: "FAQ" },
    about: { ar: "كل الأسئلة المخصصة لهذه الصفحة", en: "Every question assigned to this page" },
    anchor: "faq",
    surfaces: ["ivory", "bone"],
    numbered: true,
    source: { label: { ar: "الأسئلة الشائعة", en: "FAQs" }, href: "/admin/faqs" },
    fields: {
      ...heading,
      show_aside: toggle("إظهار كارت «سؤالك غير موجود»", "Show the “your question isn’t here” card"),
      aside_title: text("الكارت الجانبي: العنوان", "Side card: title", { max: 120, when: { field: "show_aside", is: [true] } }),
      aside_text: area("الكارت الجانبي: النص", "Side card: text", { max: 400, when: { field: "show_aside", is: [true] } }),
      aside_label: text("الكارت الجانبي: نص الزر", "Side card: button text", { max: 60, half: true, when: { field: "show_aside", is: [true] } }),
      aside_href: link("الكارت الجانبي: وجهة الزر", "Side card: button destination", { half: true, when: { field: "show_aside", is: [true] } }),
      show_clinic: toggle("إضافة سؤال العنوان والمواعيد تلقائياً", "Add the address and hours question automatically"),
      clinic_question: text("سؤال العنوان والمواعيد", "Address and hours question", { when: { field: "show_clinic", is: [true] } }),
      clinic_pending: text("الإجابة لو العنوان لم يُضف", "Answer while the address is missing", { when: { field: "show_clinic", is: [true] } }),
    },
  }),
  text_image: define({
    label: { ar: "نص وصورة", en: "Text and image" },
    about: { ar: "فقرات بجانب صورة مع زر اختياري", en: "Paragraphs beside a photo, with an optional button" },
    anchor: "story",
    surfaces: ["ivory", "bone"],
    numbered: true,
    fields: {
      ...heading,
      text: area("النص (سطر فارغ = فقرة جديدة)", "Text (an empty line starts a paragraph)", { max: 4000 }),
      image: image("الصورة", "Image"),
      image_side: select("مكان الصورة", "Image position", [
        { value: "end", label: { ar: "بعد النص", en: "After the text" } },
        { value: "start", label: { ar: "قبل النص", en: "Before the text" } },
      ]),
      button_label: text("نص الزر", "Button text", { max: 60, half: true }),
      button_href: link("وجهة الزر", "Button destination", { half: true }),
    },
  }),
  statistics: define({
    label: { ar: "أرقام", en: "Statistics" },
    about: { ar: "حتى ستة أرقام كبيرة", en: "Up to six large figures" },
    anchor: "numbers",
    surfaces: ["ivory", "bone"],
    numbered: true,
    fields: { ...heading, ...intro, stats },
  }),
} satisfies Record<string, SectionDefinition>;

export type SectionType = keyof typeof sectionTypes;
export type SectionValues<T extends SectionType> = FieldValues<(typeof sectionTypes)[T]["fields"]>;

export const isSectionType = (value: string): value is SectionType => Object.hasOwn(sectionTypes, value);

export const sectionDefinition = (type: SectionType): SectionDefinition => sectionTypes[type] as SectionDefinition;

/** Section types an administrator can add to a page. */
export const addableSections = (page: PageKey, present: string[]): SectionType[] =>
  (Object.keys(sectionTypes) as SectionType[]).filter((type) => {
    const definition = sectionDefinition(type);
    if (definition.fixed) return false;
    if (definition.pages && !definition.pages.includes(page)) return false;
    return !(definition.single && present.includes(type));
  });
