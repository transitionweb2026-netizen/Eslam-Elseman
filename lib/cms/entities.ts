import type { Localized } from "@/content/types";
import {
  area,
  choices,
  color,
  date,
  image,
  images,
  lines,
  link,
  list,
  NO_LIMIT,
  number,
  phones,
  plain,
  ref,
  rich,
  select,
  text,
  toggle,
  videoFile,
  type Fields,
} from "./fields";

/** Everything the CMS stores outside page sections. Field names are column names. */

export const contentTypes = [
  "page",
  "doctor",
  "specialty",
  "service",
  "video_category",
  "video",
  "article_category",
  "article",
  "testimonial",
  "faq",
  "navigation",
  "footer",
  "settings",
  "texts",
] as const;
export type ContentType = (typeof contentTypes)[number];

export const tables: Record<ContentType | "section", string> = {
  page: "pages",
  section: "page_sections",
  doctor: "doctor_profile",
  specialty: "specialties",
  service: "services",
  video_category: "video_categories",
  video: "videos",
  article_category: "article_categories",
  article: "articles",
  testimonial: "testimonials",
  faq: "faqs",
  navigation: "navigation_items",
  footer: "footer_settings",
  settings: "site_settings",
  texts: "interface_texts",
};

export const isContentType = (value: unknown): value is ContentType => contentTypes.includes(value as ContentType);

/** Single-row tables. */
export const singletons = ["doctor", "footer", "settings", "texts"] as const satisfies readonly ContentType[];
export const isSingleton = (type: ContentType) => (singletons as readonly string[]).includes(type);

export type FieldGroup = {
  id: string;
  label: Localized;
  help?: Localized;
  fields: Fields;
  /** Technical settings: the form shows them folded away until opened. */
  advanced?: boolean;
};

export type EntityDefinition = {
  /** One item, e.g. "service". */
  one: Localized;
  many: Localized;
  /** Admin route: /admin/<path>. */
  path: string;
  groups: readonly FieldGroup[];
  /** Localized column that names an item. */
  labelField: string;
  /** Column holding the thumbnail for lists. */
  imageField?: string;
  /** Select column offered as a list filter (a ref to a category or a choice). */
  filterField?: string;
  collection?: { create: boolean; duplicate: boolean; order: boolean; help?: Localized };
};

const group = (id: string, ar: string, en: string, fields: Fields, help?: Localized): FieldGroup => ({
  id,
  label: { ar, en },
  fields,
  help,
});
/** Settings that rarely need a change (the item's address, a button's destination), folded away. */
const advanced = (id: string, fields: Fields): FieldGroup => ({
  id,
  label: { ar: "إعدادات متقدمة (اختياري)", en: "Advanced settings (optional)" },
  help: { ar: "لا تحتاج لتغيير شيء هنا عادةً.", en: "Usually nothing here needs a change." },
  fields,
  advanced: true,
});

const demo = toggle("محتوى تجريبي مؤقت", "Temporary demo content", {
  initial: false,
  help: {
    ar: "علامة داخلية للتذكير بأن هذا المحتوى مؤقت ويجب مراجعته من الدكتور.",
    en: "Internal mark: this content is temporary and still needs the doctor’s review.",
  },
});
const seo = {
  seo_title: text("عنوان نتائج البحث", "Search title", {
    max: 120,
    help: { ar: "الأفضل حتى 60 حرفاً. فارغ = يُكوَّن تلقائياً.", en: "Up to 60 characters works best. Empty = generated." },
  }),
  seo_description: area("وصف نتائج البحث", "Search description", {
    max: 320,
    help: { ar: "الأفضل حتى 160 حرفاً.", en: "Up to 160 characters works best." },
  }),
};
const canonical = {
  canonical_ar: plain("الرابط الأساسي للعربية (فارغ عادةً)", "Arabic canonical address (normally empty)", { format: "url", max: 400, half: true }),
  canonical_en: plain("الرابط الأساسي للإنجليزية (فارغ عادةً)", "English canonical address (normally empty)", { format: "url", max: 400, half: true }),
};
/** Made by the server when left empty (lib/admin/actions.ts): from the English name, or a short code. */
const slug = plain("الاسم في الرابط", "Name in the address", {
  format: "slug",
  max: 80,
  help: {
    ar: "يتكوّن تلقائياً من الاسم الإنجليزي، فلا تحتاج لكتابته. إن غيّرته: حروف إنجليزية صغيرة وأرقام وشرطات، وتتوقف الروابط القديمة.",
    en: "Made automatically from the English name, so there is no need to type it. If you change it: lowercase letters, numbers and dashes; old links stop working.",
  },
});
const orientation = select("اتجاه الفيديو", "Video shape", [
  { value: "auto", label: { ar: "تلقائي", en: "Automatic" } },
  { value: "portrait", label: { ar: "طولي 9:16", en: "Vertical 9:16" } },
  { value: "landscape", label: { ar: "عرضي 16:9", en: "Horizontal 16:9" } },
], { half: true });

const facts = (ar: string, en: string) =>
  list(ar, en, { ar: "سطر", en: "Line" }, {
    text: text("النص", "Text", { max: 240, required: true }),
    period: plain("السنة أو الفترة (اختياري)", "Year or period (optional)", { max: 40 }),
  });

const pagesOptions = [
  { value: "home", label: { ar: "الرئيسية", en: "Home" } },
  { value: "about", label: { ar: "عن الدكتور", en: "About" } },
  { value: "services", label: { ar: "الخدمات", en: "Services" } },
  { value: "videos", label: { ar: "الفيديوهات", en: "Videos" } },
  { value: "articles", label: { ar: "المقالات", en: "Articles" } },
  { value: "contact", label: { ar: "التواصل", en: "Contact" } },
] as const;

export const entities: Record<ContentType, EntityDefinition> = {
  page: {
    one: { ar: "صفحة", en: "Page" },
    many: { ar: "الصفحات", en: "Pages" },
    path: "pages",
    labelField: "label",
    groups: [
      group("page", "الصفحة", "Page", {
        label: text("اسم الصفحة", "Page name", { max: 80, required: true, help: { ar: "يظهر في مسار التنقل والهيرو.", en: "Shown in the breadcrumb and the hero." } }),
      }),
      group("search", "نتائج البحث", "Search results", {
        ...seo,
        noindex: toggle("إخفاء الصفحة عن محركات البحث", "Hide this page from search engines", { initial: false }),
        ...canonical,
      }),
      group("social", "المشاركة على السوشيال ميديا", "Social sharing", {
        og_title: text("عنوان المشاركة", "Share title", { max: 120 }),
        og_description: area("وصف المشاركة", "Share description", { max: 320 }),
        og_image_id: image("صورة المشاركة (1200×630)", "Share image (1200×630)", { shape: "wide" }),
        twitter_card: select("شكل كارت X", "X (Twitter) card", [
          { value: "summary_large_image", label: { ar: "صورة كبيرة", en: "Large image" } },
          { value: "summary", label: { ar: "صورة صغيرة", en: "Small image" } },
        ]),
      }),
      group("data", "البيانات المنظمة", "Structured data", {
        structured_data: toggle("إضافة بيانات Schema.org للصفحة", "Add Schema.org data to the page", {
          help: {
            ar: "تُبنى من البيانات المؤكدة فقط: الاسم والتخصص وبيانات التواصل والأسئلة. لا تُضاف تقييمات.",
            en: "Built only from confirmed data: name, specialty, contact details and questions. Never ratings.",
          },
        }),
      }),
    ],
  },
  doctor: {
    one: { ar: "ملف الدكتور", en: "Doctor profile" },
    many: { ar: "ملف الدكتور", en: "Doctor profile" },
    path: "doctor",
    labelField: "name",
    imageField: "portrait_id",
    groups: [
      group("identity", "الاسم والتخصص", "Name and specialty", {
        name: text("الاسم الكامل", "Full name", { max: 120, required: true }),
        short_name: text("الاسم المختصر", "Short name", { max: 80 }),
        specialty: text("التخصص", "Specialty", { max: 160 }),
        title: text("اللقب العلمي أو المهني", "Academic or professional title", {
          max: 160,
          help: { ar: "اتركه فارغاً حتى يؤكده الدكتور؛ الموقع يعرض «سيُضاف».", en: "Leave empty until confirmed; the site shows “to be added”." },
        }),
        years_of_experience: number("سنوات الخبرة", "Years of experience", { min: 1, max: 80 }),
      }),
      group("bio", "السيرة", "Biography", {
        bio_short: area("نبذة قصيرة", "Short biography", { max: 600, help: { ar: "تظهر في بيانات الموقع لمحركات البحث.", en: "Used in the site data for search engines." } }),
        bio_full: area("السيرة الكاملة", "Full biography", { max: 4000, help: { ar: "تظهر في صفحة «عن الدكتور».", en: "Shown on the About page." } }),
        is_demo: demo,
      }),
      group("photos", "الصور", "Photos", {
        portrait_id: image("صورة الدكتور", "Portrait", { shape: "square" }),
        portrait_is_standin: toggle("هذه صورة مؤقتة وليست صورة الدكتور", "This is a temporary photo, not the doctor", {
          help: { ar: "تُظهر على الصورة شارة «صورة مؤقتة». أوقفها بعد رفع الصورة الحقيقية.", en: "Shows a “temporary photo” label. Turn it off after uploading the real portrait." },
        }),
        gallery: images("معرض صور الدكتور", "Photo gallery", { help: { ar: "يظهر في صفحة «عن الدكتور» عند إضافة صور.", en: "Appears on the About page once photos are added." } }),
      }),
      group(
        "record",
        "السجل المهني",
        "Professional record",
        {
          qualifications: facts("المؤهلات", "Qualifications"),
          education: facts("التعليم", "Education"),
          experience: facts("الخبرة المهنية", "Professional experience"),
          memberships: facts("العضويات", "Memberships"),
          hospitals: facts("المستشفيات وأماكن العمل", "Hospitals and practice locations"),
          expertise: facts("مجالات الخبرة", "Areas of expertise"),
          achievements: facts("الإنجازات", "Achievements"),
        },
        { ar: "أضف بيانات موثقة وافق عليها الدكتور فقط.", en: "Only add documented details approved by the doctor." },
      ),
    ],
  },
  specialty: {
    one: { ar: "تخصص", en: "Specialty" },
    many: { ar: "التخصصات", en: "Specialties" },
    path: "specialties",
    labelField: "name",
    imageField: "image_id",
    collection: {
      create: true,
      duplicate: false,
      order: true,
      help: {
        ar: "تظهر كسكاشن داخل الصفحات وكفلتر لقائمة الإجراءات، وليست صفحات مستقلة.",
        en: "Shown as sections inside pages and as filters of the procedure list; never as pages.",
      },
    },
    groups: [
      group("main", "التخصص", "Specialty", {
        name: text("الاسم", "Name", { max: 80, required: true }),
        description: area("الوصف", "Description", { max: 400 }),
        image_id: image("الصورة", "Image", { shape: "wide" }),
        icon: select("أيقونة (اختياري)", "Icon (optional)", [
          { value: "", label: { ar: "بدون", en: "None" } },
          { value: "scope", label: { ar: "منظار", en: "Scope" } },
          { value: "scissors", label: { ar: "أدوات جراحية", en: "Surgical tools" } },
          { value: "stethoscope", label: { ar: "سماعة", en: "Stethoscope" } },
          { value: "activity", label: { ar: "مؤشر حيوي", en: "Vital sign" } },
          { value: "heart", label: { ar: "رعاية", en: "Care" } },
          { value: "shield", label: { ar: "وقاية", en: "Protection" } },
        ], { half: true }),
        is_enabled: toggle("مفعّل", "Enabled", { half: true }),
      }),
      advanced("advanced", { slug }),
    ],
  },
  service: {
    one: { ar: "خدمة", en: "Service" },
    many: { ar: "الخدمات والإجراءات", en: "Services" },
    path: "services",
    labelField: "name",
    imageField: "image_id",
    filterField: "specialty_id",
    collection: { create: true, duplicate: true, order: true },
    groups: [
      group("card", "الكارت", "Card", {
        name: text("اسم الإجراء", "Procedure name", { max: 140, required: true }),
        summary: area("وصف قصير", "Short description", { max: 500 }),
        specialty_id: ref("التخصص", "Specialty", "specialty", { half: true, required: true }),
        image_id: image("الصورة", "Image", { shape: "wide" }),
        is_confirmed: toggle("أكد الدكتور تقديم هذا الإجراء", "The doctor confirmed he offers this procedure", {
          initial: false,
          help: { ar: "قبل التأكيد تظهر شارة «غير مؤكد».", en: "Until confirmed, an “unconfirmed” label is shown." },
        }),
        is_demo: demo,
      }),
      group("details", "تفاصيل النافذة", "Popup details", {
        overview: area("نبذة عن الإجراء", "Overview", { max: 3000 }),
        steps: lines("خطوات الإجراء", "What the procedure involves", { max: 12, itemMax: 400 }),
        benefits: lines("الفوائد المحتملة", "Potential benefits", { max: 12, itemMax: 240 }),
        faqs: list("أسئلة عن الإجراء", "Procedure questions", { ar: "سؤال", en: "Question" }, {
          question: text("السؤال", "Question", { max: 240, required: true }),
          answer: area("الإجابة", "Answer", { max: 1200 }),
        }),
        gallery: images("صور إضافية", "Related images", { max: 8 }),
      }),
      advanced("link", {
        cta_label: text("نص زر الحجز (فارغ = الافتراضي)", "Booking button text (empty = default)", { max: 60 }),
        cta_href: link("وجهة الزر (فارغ = نموذج الحجز لهذا الإجراء)", "Button destination (empty = booking form for this procedure)"),
        slug,
      }),
    ],
  },
  video_category: {
    one: { ar: "موضوع فيديو", en: "Video topic" },
    many: { ar: "مواضيع الفيديو", en: "Video topics" },
    path: "video-categories",
    labelField: "name",
    collection: { create: true, duplicate: false, order: true },
    groups: [group("main", "الموضوع", "Topic", { name: text("الاسم", "Name", { max: 80, required: true }) }), advanced("advanced", { slug })],
  },
  video: {
    one: { ar: "فيديو", en: "Video" },
    many: { ar: "الفيديوهات", en: "Videos" },
    path: "videos",
    labelField: "title",
    imageField: "cover_id",
    filterField: "category_id",
    collection: { create: true, duplicate: true, order: true },
    groups: [
      group("main", "الفيديو", "Video", {
        title: text("العنوان", "Title", { max: 160, required: true }),
        description: area("الوصف", "Description", { max: 800 }),
        category_id: ref("الموضوع", "Topic", "video_category", { half: true, required: true }),
        service_id: ref("إجراء مرتبط (اختياري)", "Related procedure (optional)", "service", { half: true }),
        cover_id: image("الغلاف الطولي 9:16", "Vertical cover 9:16", {
          shape: "portrait",
          help: { ar: "يظهر دائماً بنسبة 9:16، ويبقى مكان الفيديو حتى تضيفه.", en: "Always shown at 9:16, and in place of the video until one is added." },
        }),
        is_featured: toggle("فيديو مميز", "Featured video", { initial: false, half: true }),
        is_demo: demo,
      }),
      group("source", "مصدر الفيديو", "Video source", {
        source_type: select("المصدر", "Source", [
          { value: "none", label: { ar: "لا يوجد بعد (يظهر الغلاف)", en: "Not yet (shows the cover)" } },
          { value: "youtube", label: { ar: "YouTube", en: "YouTube" } },
          { value: "shorts", label: { ar: "YouTube Shorts", en: "YouTube Shorts" } },
          { value: "external", label: { ar: "رابط خارجي", en: "External address" } },
          { value: "upload", label: { ar: "ملف مرفوع", en: "Uploaded file" } },
        ]),
        source_url: plain("رابط الفيديو", "Video address", { format: "url", max: 400, when: { field: "source_type", is: ["youtube", "shorts", "external"] } }),
        file_id: videoFile("ملف الفيديو", "Video file", { when: { field: "source_type", is: ["upload"] } }),
        orientation,
        duration: plain("المدة (مثل 2:45)", "Duration (e.g. 2:45)", { format: "duration", max: 8, half: true }),
      }),
      { ...group("seo", "محركات البحث والرابط (اختياري)", "Search engines and address (optional)", { ...seo, slug }), advanced: true },
    ],
  },
  article_category: {
    one: { ar: "موضوع مقالات", en: "Article topic" },
    many: { ar: "مواضيع المقالات", en: "Article topics" },
    path: "article-categories",
    labelField: "name",
    collection: { create: true, duplicate: false, order: true },
    groups: [group("main", "الموضوع", "Topic", { name: text("الاسم", "Name", { max: 80, required: true }) }), advanced("advanced", { slug })],
  },
  article: {
    one: { ar: "مقال", en: "Article" },
    many: { ar: "المقالات", en: "Articles" },
    path: "articles",
    labelField: "title",
    imageField: "image_id",
    filterField: "category_id",
    collection: { create: true, duplicate: true, order: true },
    groups: [
      group("main", "المقال", "Article", {
        title: text("العنوان", "Title", { max: 180, required: true }),
        excerpt: area("الملخص", "Summary", { max: NO_LIMIT }),
        points: lines("النقاط الأساسية", "Key points", { max: 30, itemMax: 1000 }),
        body: rich("نص المقال", "Article text"),
      }),
      group("details", "التفاصيل", "Details", {
        category_id: ref("الموضوع", "Topic", "article_category", { half: true, required: true }),
        service_id: ref("إجراء مرتبط (اختياري)", "Related procedure (optional)", "service", { half: true }),
        image_id: image("الصورة الرئيسية", "Featured image", { shape: "wide" }),
        thumbnail_id: image("صورة الكارت (اختياري)", "Card image (optional)", { shape: "wide" }),
        tags: lines("وسوم", "Tags", { max: 12, itemMax: 40 }),
        author: text("الكاتب", "Author", { max: 120 }),
        published_on: date("تاريخ النشر", "Publication date", { half: true }),
        reading_minutes: number("دقائق القراءة", "Reading minutes", { min: 1, max: 120, half: true }),
        is_featured: toggle("مقال مميز", "Featured article", { initial: false, half: true }),
        is_demo: demo,
      }),
      group("seo", "الرابط ومحركات البحث", "Address and search engines", {
        slug_ar: plain("الرابط بالعربية", "Arabic address", {
          format: "slug_ar", required: true, max: 120, half: true,
          help: { ar: "حروف عربية أو إنجليزية وشرطات.", en: "Arabic or Latin letters and dashes." },
        }),
        slug_en: plain("الرابط بالإنجليزية", "English address", { format: "slug", required: true, max: 120, half: true }),
        ...seo,
        ...canonical,
        og_image_id: image("صورة المشاركة", "Share image", { shape: "wide" }),
        noindex: toggle("إخفاء المقال عن محركات البحث", "Hide this article from search engines", { initial: false }),
      }),
    ],
  },
  testimonial: {
    one: { ar: "تجربة مريض", en: "Testimonial" },
    many: { ar: "تجارب المرضى", en: "Testimonials" },
    path: "testimonials",
    labelField: "author",
    imageField: "cover_id",
    filterField: "kind",
    collection: {
      create: true,
      duplicate: false,
      order: true,
      help: {
        ar: "أضف تجارب حقيقية فقط. لا يمكن نشر أي تجربة قبل تسجيل موافقة المريض وتاريخها.",
        en: "Only add genuine testimonials. Nothing can be published before the patient’s approval and its date are recorded.",
      },
    },
    groups: [
      group("main", "التجربة", "Testimonial", {
        kind: select("النوع", "Type", [
          { value: "written", label: { ar: "مكتوبة", en: "Written" } },
          { value: "video", label: { ar: "فيديو", en: "Video" } },
        ], { half: true }),
        service_id: ref("إجراء مرتبط (اختياري)", "Related procedure (optional)", "service", { half: true }),
        author: text("الاسم كما وافق المريض", "Name as the patient agreed", { max: 120, required: true, help: { ar: "مثل الاسم الأول أو الحروف الأولى.", en: "For example a first name or initials." } }),
        quote: area("كلام المريض كما قاله", "The patient’s own words", { max: 1500, when: { field: "kind", is: ["written"] } }),
        title: text("عنوان الفيديو", "Video title", { max: 160, when: { field: "kind", is: ["video"] } }),
        source_url: plain("رابط الفيديو (YouTube أو Shorts)", "Video address (YouTube or Shorts)", { format: "url", max: 400, when: { field: "kind", is: ["video"] } }),
        file_id: videoFile("أو ملف مرفوع", "Or an uploaded file", { when: { field: "kind", is: ["video"] } }),
        cover_id: image("الغلاف الطولي 9:16", "Vertical cover 9:16", { shape: "portrait", when: { field: "kind", is: ["video"] } }),
        orientation: { ...orientation, when: { field: "kind", is: ["video"] } },
      }),
      group(
        "consent",
        "الموافقة",
        "Approval",
        {
          approval_status: select("حالة الموافقة", "Approval status", [
            { value: "pending", label: { ar: "في انتظار موافقة المريض", en: "Waiting for the patient" } },
            { value: "approved", label: { ar: "وافق المريض كتابةً", en: "Approved in writing" } },
            { value: "withdrawn", label: { ar: "سحب المريض الموافقة", en: "Approval withdrawn" } },
          ], { half: true }),
          approved_on: date("تاريخ الموافقة", "Approval date", { half: true }),
          consent_note: plain("مكان حفظ الموافقة (خاص، لا يظهر على الموقع)", "Where the consent is kept (private, never shown)", { max: 300 }),
        },
        {
          ar: "لا تُنشر التجربة إلا إذا كانت الحالة «وافق المريض كتابةً» ومعها تاريخ.",
          en: "A testimonial is published only when it is approved in writing and dated.",
        },
      ),
    ],
  },
  faq: {
    one: { ar: "سؤال", en: "Question" },
    many: { ar: "الأسئلة الشائعة", en: "FAQs" },
    path: "faqs",
    labelField: "question",
    collection: { create: true, duplicate: true, order: true },
    groups: [
      group("main", "السؤال", "Question", {
        question: text("السؤال", "Question", { max: 240, required: true }),
        answer: area("الإجابة", "Answer", { max: 2000 }),
        pages: choices("يظهر في صفحات", "Shown on pages", pagesOptions, {
          help: { ar: "يظهر داخل سكشن الأسئلة في الصفحات المختارة.", en: "Appears in the FAQ section of the chosen pages." },
        }),
        is_enabled: toggle("مفعّل", "Enabled", { half: true }),
        is_demo: demo,
      }),
    ],
  },
  navigation: {
    one: { ar: "رابط", en: "Link" },
    many: { ar: "القوائم", en: "Navigation" },
    path: "navigation",
    labelField: "label",
    filterField: "location",
    collection: {
      create: true,
      duplicate: false,
      order: true,
      help: {
        ar: "روابط الهيدر والفوتر وزر الحجز. رابط صفحة غير منشورة يختفي تلقائياً.",
        en: "Links of the header, the footer and the booking button. A link to an unpublished page hides itself.",
      },
    },
    groups: [
      group("main", "الرابط", "Link", {
        label: text("النص", "Text", { max: 60, required: true }),
        href: link("الوجهة", "Destination", { required: true }),
        location: select("المكان", "Location", [
          { value: "header", label: { ar: "الهيدر", en: "Header" } },
          { value: "footer", label: { ar: "الفوتر", en: "Footer" } },
          { value: "button", label: { ar: "زر الحجز في الهيدر", en: "Booking button in the header" } },
        ], { half: true }),
        is_enabled: toggle("ظاهر", "Visible", { half: true }),
      }),
    ],
  },
  footer: {
    one: { ar: "الفوتر", en: "Footer" },
    many: { ar: "الفوتر", en: "Footer" },
    path: "footer",
    labelField: "wordmark",
    groups: [
      group("main", "النصوص", "Texts", {
        tagline: area("الوصف تحت الشعار", "Text under the logo", { max: 300 }),
        pages_title: text("عنوان قائمة الصفحات", "Pages list title", { max: 60 }),
        contact_title: text("عنوان بيانات التواصل", "Contact list title", { max: 60 }),
        copyright: text("حقوق النشر (بعد السنة والاسم)", "Copyright (after the year and name)", { max: 200 }),
        disclaimer: area("التنبيه الطبي", "Medical notice", { max: 400 }),
      }),
      group("button", "الزر", "Button", {
        show_button: toggle("إظهار الزر", "Show the button"),
        button_label: text("نص الزر", "Button text", { max: 60, when: { field: "show_button", is: [true] } }),
        button_href: link("وجهة الزر", "Button destination", { when: { field: "show_button", is: [true] } }),
      }),
      group("wordmark", "الاسم الكبير ورخص الصور", "Large name and photo credits", {
        show_wordmark: toggle("إظهار الاسم الكبير", "Show the large name"),
        wordmark: text("الاسم الكبير", "Large name", { max: 30, when: { field: "show_wordmark", is: [true] } }),
        show_credits: toggle("إظهار رخص الصور المجانية", "Show the photo licence credits", {
          help: {
            ar: "رخص CC BY تتطلب ذكر المصدر. لا توقفها إلا بعد استبدال كل الصور المؤقتة.",
            en: "CC BY licences require the credit. Turn it off only after replacing every temporary photo.",
          },
        }),
        credits_title: text("عنوان الرخص", "Credits title", { max: 60, when: { field: "show_credits", is: [true] } }),
        credits_note: area("ملاحظة الرخص", "Credits note", { max: 300, when: { field: "show_credits", is: [true] } }),
      }),
    ],
  },
  settings: {
    one: { ar: "الإعدادات", en: "Settings" },
    many: { ar: "الإعدادات", en: "Settings" },
    path: "settings",
    labelField: "site_name",
    groups: [
      group("identity", "الهوية", "Identity", {
        site_name: text("اسم الموقع", "Site name", { max: 120, required: true }),
        brand_line: text("السطر تحت الاسم في الهيدر", "Line under the name in the header", { max: 160 }),
        logo_mark_id: image("الشعار المختصر (فارغ = الشعار الأصلي)", "Logo mark (empty = original logo)", { shape: "square", half: true }),
        logo_symbol_id: image("شعار الفوتر (فارغ = الشعار الأصلي)", "Footer logo (empty = original logo)", { shape: "wide", half: true }),
        favicon_id: image("أيقونة المتصفح (فارغ = الأصلية)", "Browser icon (empty = original)", { shape: "square", half: true }),
      }),
      group("contact", "التواصل", "Contact", {
        phones: phones("أرقام التليفون", "Phone numbers", { help: { ar: "الأول هو الرقم الرئيسي.", en: "The first is the main number." } }),
        whatsapp: plain("رقم واتساب بالصيغة الدولية", "WhatsApp number, international format", { format: "whatsapp", max: 20, half: true, help: { ar: "أرقام فقط مثل 201001234567.", en: "Digits only, e.g. 201001234567." } }),
        email: plain("البريد الإلكتروني", "Email", { format: "email", max: 160, half: true }),
        address: area("العنوان", "Address", { max: 300 }),
        hours: area("مواعيد العمل", "Opening hours", { max: 300 }),
        map_url: plain("رابط الخريطة", "Map address", { format: "url", max: 600 }),
        latitude: number("خط العرض", "Latitude", { min: -90, max: 90, decimal: true, half: true }),
        longitude: number("خط الطول", "Longitude", { min: -180, max: 180, decimal: true, half: true }),
      }),
      group("social", "السوشيال ميديا", "Social media", {
        facebook_url: plain("Facebook", "Facebook", { format: "url", max: 300, half: true }),
        instagram_url: plain("Instagram", "Instagram", { format: "url", max: 300, half: true }),
        youtube_url: plain("YouTube", "YouTube", { format: "url", max: 300, half: true }),
        tiktok_url: plain("TikTok", "TikTok", { format: "url", max: 300, half: true }),
      }),
      group("booking", "الحجز", "Appointments", {
        booking_enabled: toggle("نموذج الحجز مفعّل", "Booking form is on"),
        booking_save: toggle("حفظ الطلبات في لوحة التحكم", "Save requests in the dashboard"),
        booking_whatsapp: toggle("عرض الإرسال على واتساب أيضاً", "Also offer sending on WhatsApp"),
      }),
      group("seo", "محركات البحث الافتراضية", "Search engine defaults", {
        ...seo,
        og_image_id: image("صورة المشاركة الافتراضية", "Default share image", { shape: "wide" }),
      }),
      group("language", "اللغات", "Languages", {
        default_locale: select("لغة الصفحة الأولى", "Language of the first page", [
          { value: "ar", label: { ar: "العربية", en: "Arabic" } },
          { value: "en", label: { ar: "الإنجليزية", en: "English" } },
        ], { half: true }),
        english_enabled: toggle("النسخة الإنجليزية مفعّلة", "English version is on", { half: true }),
      }),
      group("colors", "ألوان الهوية", "Brand colours", {
        color_primary: color("اللون الأساسي", "Primary colour", "#d09a15", { half: true }),
        color_secondary: color("اللون الثاني", "Secondary colour", "#fff384", { half: true }),
      }, { ar: "لا يُحفظ لون يجعل النصوص غير مقروءة.", en: "A colour that makes text unreadable is not accepted." }),
    ],
  },
  texts: {
    one: { ar: "نصوص الواجهة", en: "Interface texts" },
    many: { ar: "نصوص الواجهة", en: "Interface texts" },
    path: "texts",
    labelField: "id",
    groups: [],
  },
};

export const contentTypeByPath = Object.fromEntries(
  (Object.keys(entities) as ContentType[]).map((type) => [entities[type].path, type]),
) as Record<string, ContentType>;

/** Every field of a type, across its groups. */
export const entityFields = (type: ContentType): Fields =>
  Object.assign({}, ...entities[type].groups.map((entry) => entry.fields)) as Fields;
