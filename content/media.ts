import type { ImageKey } from "./images";
import type { Localized } from "./types";

/**
 * Medical videos and articles.
 *
 * DEMO CONTENT — the descriptions, durations, excerpts and key points below are
 * general patient-education copy written to show the layout. They are flagged
 * `demo: true` and must be replaced with the doctor's approved material before
 * publication. Covers and article images are temporary (see content/images.ts).
 *
 * VIDEOS — set `src` to make a video playable. Accepted forms:
 *   https://www.youtube.com/shorts/<id>   vertical (9:16)
 *   https://www.youtube.com/watch?v=<id>  horizontal (16:9)
 *   https://youtu.be/<id>                 horizontal (16:9)
 *   /videos/<file>.mp4                    a file in /public, vertical by default
 * Set `orientation` only to override the detected shape. Cards are always 9:16;
 * a horizontal video plays in a 16:9 frame instead of being cropped.
 *
 * ARTICLES — an article is "published" once its `publishedAt` and `url` are set.
 * Until then the card opens a summary with the key points.
 */

export type MediaTopic = "laparoscopic" | "general" | "anorectal" | "preparation" | "recovery";

export const mediaTopics: { id: MediaTopic; label: Localized }[] = [
  { id: "laparoscopic", label: { ar: "جراحة المناظير", en: "Laparoscopic surgery" } },
  { id: "general", label: { ar: "جراحة عامة", en: "General surgery" } },
  { id: "anorectal", label: { ar: "الشرج والمستقيم", en: "Anorectal" } },
  { id: "preparation", label: { ar: "قبل العملية", en: "Before surgery" } },
  { id: "recovery", label: { ar: "بعد العملية", en: "After surgery" } },
];

export type VideoOrientation = "portrait" | "landscape";

export type Video = {
  id: string;
  topic: MediaTopic;
  title: Localized;
  description: Localized;
  /** YouTube (Shorts/watch/youtu.be) URL or a /public file path, once published. */
  src: string | null;
  /** Overrides the orientation detected from `src`. */
  orientation?: VideoOrientation;
  /** Key in content/images.ts. Always shown at 9:16. */
  cover: ImageKey;
  /** Display duration, e.g. "4:20". */
  duration: string | null;
  /** Id of a related procedure in content/services.ts. */
  serviceId?: string;
  /** True while title/description/duration are demonstration copy. */
  demo: boolean;
};

export type Article = {
  id: string;
  topic: MediaTopic;
  title: Localized;
  /** Summary shown on the card and in the summary popup. */
  excerpt: Localized;
  /** Key points shown in the summary popup. */
  points: Localized<string[]>;
  /** Key in content/images.ts. */
  image: ImageKey;
  /** ISO date of publication. */
  publishedAt: string | null;
  readingMinutes: number | null;
  /** Where the full article is published. */
  url: string | null;
  serviceId?: string;
  /** True while excerpt/points/minutes are demonstration copy. */
  demo: boolean;
};

export const videos: Video[] = [
  {
    id: "what-is-laparoscopy",
    topic: "laparoscopic",
    title: { ar: "ما هي جراحة المناظير؟", en: "What is laparoscopic surgery?" },
    description: {
      ar: "شرح مبسّط لطريقة عمل جراحة المناظير: الكاميرا والفتحات الصغيرة، ولماذا يكون التعافي أسرع في كثير من الأحيان.",
      en: "A short explainer on how keyhole surgery works: the camera, the small openings, and why recovery is often quicker.",
    },
    src: null,
    cover: "video-what-is-laparoscopy",
    duration: "2:45",
    demo: true,
  },
  {
    id: "gallbladder-step-by-step",
    topic: "laparoscopic",
    title: { ar: "استئصال المرارة بالمنظار خطوة بخطوة", en: "Laparoscopic gallbladder removal, step by step" },
    description: {
      ar: "من أول أعراض حصوات المرارة حتى العودة إلى البيت: ما الذي تتضمنه كل مرحلة من مراحل استئصال المرارة بالمنظار.",
      en: "From the first symptoms of gallstones to going home: what each stage of laparoscopic gallbladder removal involves.",
    },
    src: null,
    cover: "video-gallbladder-step-by-step",
    duration: "4:10",
    serviceId: "lap-cholecystectomy",
    demo: true,
  },
  {
    id: "hernia-explained",
    topic: "general",
    title: { ar: "الفتق: أنواعه وطرق إصلاحه", en: "Hernia: types and ways to repair it" },
    description: {
      ar: "لماذا يحدث الفتق، وكيف تتعرّف عليه، وما الفرق بين الإصلاح بالجراحة المفتوحة والإصلاح بالمنظار.",
      en: "Why hernias form, how to recognise one, and how open and laparoscopic repairs differ.",
    },
    src: null,
    cover: "video-hernia-explained",
    duration: "3:30",
    serviceId: "lap-hernia",
    demo: true,
  },
  {
    id: "first-consultation",
    topic: "preparation",
    title: { ar: "ماذا يحدث في الكشف الأول؟", en: "What happens at your first consultation?" },
    description: {
      ar: "ما الذي تحضره معك، وما الأسئلة التي ستُسأل عنها، وكيف يُتخذ قرار الجراحة بالمشاركة معك.",
      en: "What to bring, the questions you'll be asked, and how decisions about surgery are made together with you.",
    },
    src: null,
    cover: "video-first-consultation",
    duration: "2:20",
    demo: true,
  },
  {
    id: "anaesthesia-explained",
    topic: "preparation",
    title: { ar: "التخدير: ماذا تتوقع؟", en: "Anaesthesia: what to expect" },
    description: {
      ar: "الفرق بين التخدير الموضعي والنصفي والكلي، وما الذي ستشعر به، ولماذا يُعد الصيام مهماً لسلامتك.",
      en: "Local, spinal or general anaesthesia — what each feels like, and why fasting matters for your safety.",
    },
    src: null,
    cover: "video-anaesthesia",
    duration: "3:05",
    demo: true,
  },
  {
    id: "surgery-day",
    topic: "preparation",
    title: { ar: "الاستعداد ليوم العملية", en: "Getting ready for surgery day" },
    description: {
      ar: "الصيام وموعد الوصول وما ترتديه، وما يحدث من لحظة الدخول إلى المستشفى حتى غرفة العمليات.",
      en: "Fasting, arrival time and what to wear — and what happens from check-in to the operating room.",
    },
    src: null,
    cover: "video-surgery-day",
    duration: "2:50",
    demo: true,
  },
  {
    id: "recovery-at-home",
    topic: "recovery",
    title: { ar: "التعافي في البيت بعد العملية", en: "Recovering at home after surgery" },
    description: {
      ar: "المسكنات والمشي والأكل والاستحمام: دليل عملي للأيام الأولى في البيت.",
      en: "Pain relief, walking, eating and showering — a practical guide to the first days at home.",
    },
    src: null,
    cover: "video-recovery-at-home",
    duration: "3:40",
    demo: true,
  },
  {
    id: "warning-signs",
    topic: "recovery",
    title: { ar: "علامات تستدعي التواصل بعد العملية", en: "Warning signs after surgery" },
    description: {
      ar: "الحرارة، أو الألم المتزايد، أو احمرار الجرح، أو القيء: علامات بعد العملية تستدعي الاتصال بالعيادة.",
      en: "Fever, increasing pain, a red wound or vomiting: signs after surgery that need a call to the clinic.",
    },
    src: null,
    cover: "video-warning-signs",
    duration: "2:15",
    demo: true,
  },
];

export const articles: Article[] = [
  {
    id: "gallstones",
    topic: "laparoscopic",
    title: { ar: "حصوات المرارة: متى تحتاج إلى جراحة؟", en: "Gallstones: when is surgery needed?" },
    excerpt: {
      ar: "كثير من حصوات المرارة لا يسبب أي مشكلة. يشرح هذا المقال الأعراض التي تشير إلى المرارة، وكيف تؤكد الموجات فوق الصوتية التشخيص، ومتى يُنصح عادةً بالاستئصال.",
      en: "Many gallstones never cause trouble. This article explains which symptoms point to the gallbladder, how ultrasound confirms the diagnosis, and when removal is usually recommended.",
    },
    points: {
      ar: [
        "الحصوات المكتشفة صدفة دون أعراض لا تحتاج غالباً إلى علاج.",
        "الألم المعتاد يكون أعلى يمين البطن، وكثيراً ما يأتي بعد الوجبات الدسمة.",
        "الموجات فوق الصوتية هي الفحص الأول المعتاد.",
        "تكرار النوبات أو حدوث مضاعفات من الأسباب الشائعة للتوصية بالاستئصال.",
      ],
      en: [
        "Stones found by chance without symptoms often need no treatment.",
        "Typical pain is in the upper right abdomen, often after fatty meals.",
        "Ultrasound is the usual first test.",
        "Repeated attacks or complications are common reasons to recommend removal.",
      ],
    },
    image: "article-gallstones",
    publishedAt: null,
    readingMinutes: 5,
    url: null,
    serviceId: "lap-cholecystectomy",
    demo: true,
  },
  {
    id: "inguinal-hernia",
    topic: "general",
    title: { ar: "الفتق الإربي: الأعراض وخيارات العلاج", en: "Inguinal hernia: symptoms and treatment options" },
    excerpt: {
      ar: "قد يكون الانتفاخ في منطقة الإربية الذي يزداد مع السعال أو الشد فتقاً إربياً. تعرّف على العلامات المعتادة، وطريقة التشخيص، وخيارات الإصلاح.",
      en: "A bulge in the groin that grows when you cough or strain may be an inguinal hernia. Learn the typical signs, how it is diagnosed, and the options for repair.",
    },
    points: {
      ar: [
        "انتفاخ لين قد يختفي عند الاستلقاء.",
        "يُشخَّص عادةً بالفحص السريري.",
        "يمكن إصلاحه بالجراحة المفتوحة أو بالمنظار، وغالباً بشبكة جراحية.",
        "الانتفاخ الصلب المؤلم الذي لا يعود إلى مكانه حالة طارئة.",
      ],
      en: [
        "A soft bulge that may disappear when lying down.",
        "Diagnosis is usually made by examination.",
        "Repair can be open or laparoscopic, often with mesh.",
        "A hard, painful bulge that won't go back is an emergency.",
      ],
    },
    image: "article-inguinal-hernia",
    publishedAt: null,
    readingMinutes: 4,
    url: null,
    serviceId: "lap-hernia",
    demo: true,
  },
  {
    id: "appendicitis",
    topic: "laparoscopic",
    title: { ar: "التهاب الزائدة الدودية: علامات تستدعي الطوارئ", en: "Appendicitis: signs that need emergency care" },
    excerpt: {
      ar: "التهاب الزائدة من أكثر أسباب جراحات البطن الطارئة شيوعاً. تعرّف على نمط الألم والعلامات التي تعني ضرورة التقييم في اليوم نفسه.",
      en: "Appendicitis is one of the most common reasons for emergency abdominal surgery. Know the pattern of pain and the signs that mean you should be seen the same day.",
    },
    points: {
      ar: [
        "يبدأ الألم غالباً حول السرة ثم ينتقل إلى أسفل البطن من الجهة اليمنى.",
        "الحرارة والغثيان وفقدان الشهية أعراض شائعة.",
        "لا تنتظر أن يهدأ الألم من تلقاء نفسه إذا كان يزداد.",
        "العلاج المبكر يقلل خطر المضاعفات.",
      ],
      en: [
        "Pain often starts around the navel and moves to the lower right.",
        "Fever, nausea and loss of appetite are common.",
        "Don't wait for pain to settle if it keeps getting worse.",
        "Early treatment lowers the risk of complications.",
      ],
    },
    image: "article-appendicitis",
    publishedAt: null,
    readingMinutes: 4,
    url: null,
    serviceId: "appendectomy",
    demo: true,
  },
  {
    id: "thyroid-nodules",
    topic: "general",
    title: { ar: "عُقيدات الغدة الدرقية: متى يُنصح بالجراحة؟", en: "Thyroid nodules: when is surgery advised?" },
    excerpt: {
      ar: "عُقيدات الغدة الدرقية شائعة جداً وأغلبها حميد. إليك طريقة تقييمها، والحالات التي تُناقش فيها الجراحة عادةً.",
      en: "Thyroid nodules are very common and most are benign. Here is how they are assessed, and the situations in which surgery is usually discussed.",
    },
    points: {
      ar: [
        "تُكتشف أغلب العُقيدات صدفة، ومعظمها حميد.",
        "يجمع التقييم بين الموجات فوق الصوتية وتحاليل الدم، وأحياناً عينة بالإبرة.",
        "تُدرس الجراحة عند نتائج مثيرة للشك أو أعراض ضغط أو بعض حالات فرط النشاط.",
        "كثير من العُقيدات يحتاج فقط إلى متابعة دورية.",
      ],
      en: [
        "Most nodules are found by chance, and most are benign.",
        "Assessment combines ultrasound, blood tests and sometimes a needle biopsy.",
        "Surgery is considered for suspicious results, pressure symptoms or some overactive glands.",
        "Many nodules only need periodic follow-up.",
      ],
    },
    image: "article-thyroid-nodules",
    publishedAt: null,
    readingMinutes: 6,
    url: null,
    serviceId: "thyroid",
    demo: true,
  },
  {
    id: "haemorrhoids-fissure",
    topic: "anorectal",
    title: {
      ar: "البواسير والشرخ: من العلاج التحفظي إلى الجراحة",
      en: "Haemorrhoids and fissures: from conservative care to surgery",
    },
    excerpt: {
      ar: "البواسير والشرخ الشرجي حالات شائعة وقابلة للعلاج، ويتحسن أغلبها بإجراءات بسيطة. يشرح هذا المقال خطوات العلاج ومتى قد يفيد الإجراء الجراحي.",
      en: "Haemorrhoids and anal fissures are common and treatable, and most improve with simple measures. This article explains the steps and when a procedure may help.",
    },
    points: {
      ar: [
        "الألياف والسوائل وتجنّب الحزق أساس العلاج.",
        "الشرخ يسبب عادةً ألماً حاداً أثناء التبرز، والبواسير كثيراً ما تسبب نزيفاً دون ألم.",
        "قد تستفيد الحالات المستمرة من إجراء بسيط أو جراحة.",
        "يجب أن يقيّم الطبيب أي نزيف من الشرج.",
      ],
      en: [
        "Fibre, fluids and avoiding straining are the foundation of treatment.",
        "Fissures usually cause sharp pain on passing stool; haemorrhoids often cause painless bleeding.",
        "Persistent cases may benefit from a procedure or surgery.",
        "Any rectal bleeding should be assessed by a doctor.",
      ],
    },
    image: "article-haemorrhoids-fissure",
    publishedAt: null,
    readingMinutes: 5,
    url: null,
    serviceId: "anorectal",
    demo: true,
  },
  {
    id: "pilonidal-sinus",
    topic: "anorectal",
    title: { ar: "الناسور العصعصي: فهم الحالة وخيارات العلاج", en: "Pilonidal sinus: the condition and treatment options" },
    excerpt: {
      ar: "قد يكون التورم المؤلم أعلى الشق بين الأليتين ناسوراً عصعصياً. تعرّف على أسبابه وطرق علاجه وكيف تقلل احتمال عودته.",
      en: "A painful swelling at the top of the buttock crease may be a pilonidal sinus. Learn why it happens, how it is treated, and how to lower the chance of it returning.",
    },
    points: {
      ar: [
        "للشعر والاحتكاك دور في تكوّنه.",
        "يُصرَّف الخراج أولاً لتخفيف الألم.",
        "العلاج الدائم يكون باستئصال القناة.",
        "النظافة وإزالة الشعر تساعدان على تقليل احتمال العودة.",
      ],
      en: [
        "Hair and friction play a part in how it forms.",
        "An abscess is drained first to relieve the pain.",
        "Lasting treatment removes the sinus tract.",
        "Hygiene and hair removal help reduce recurrence.",
      ],
    },
    image: "article-pilonidal-sinus",
    publishedAt: null,
    readingMinutes: 5,
    url: null,
    serviceId: "pilonidal",
    demo: true,
  },
  {
    id: "pre-surgery-checklist",
    topic: "preparation",
    title: { ar: "قائمة التحضير قبل العملية", en: "Your pre-surgery checklist" },
    excerpt: {
      ar: "قائمة عملية للأيام التي تسبق العملية: من التحاليل والأدوية إلى الصيام وما تحضره معك.",
      en: "A practical checklist for the days before your operation — from tests and medications to fasting and what to pack.",
    },
    points: {
      ar: [
        "أحضر تحاليلك وأشعتك السابقة وقائمة بأدويتك.",
        "اسأل عن الأدوية التي تحتاج إلى تعديل مثل مسيّلات الدم، ولا توقفها من تلقاء نفسك.",
        "التزم بتعليمات الصيام كما أُعطيت لك تماماً.",
        "رتّب لوجود مرافق يعيدك إلى البيت.",
      ],
      en: [
        "Bring your previous tests, imaging and a list of your medications.",
        "Ask which medicines, such as blood thinners, need adjusting — never stop them on your own.",
        "Follow the fasting instructions you are given exactly.",
        "Arrange for someone to take you home.",
      ],
    },
    image: "article-pre-surgery-checklist",
    publishedAt: null,
    readingMinutes: 3,
    url: null,
    demo: true,
  },
  {
    id: "wound-care",
    topic: "recovery",
    title: { ar: "العناية بالجرح بعد العملية", en: "Caring for your wound after surgery" },
    excerpt: {
      ar: "العناية الجيدة بالجرح تساعد على الالتئام وتتيح اكتشاف أي مشكلة مبكراً. إليك ما هو طبيعي بعد العملية، وما الذي يستدعي الاتصال بالعيادة.",
      en: "Good wound care helps healing and lets you spot problems early. Here is what is normal after surgery, and what should prompt a call to the clinic.",
    },
    points: {
      ar: [
        "حافظ على الضمادة نظيفة وجافة حسب التعليمات.",
        "التورم والكدمات البسيطة شائعة في الأيام الأولى.",
        "زيادة الاحمرار أو الإفرازات أو الحرارة أو اشتداد الألم تحتاج إلى تقييم.",
        "اغسل يديك قبل لمس الجرح.",
      ],
      en: [
        "Keep the dressing clean and dry as instructed.",
        "Mild swelling and bruising are common in the first days.",
        "Increasing redness, discharge, fever or worsening pain need assessment.",
        "Wash your hands before touching the wound.",
      ],
    },
    image: "article-wound-care",
    publishedAt: null,
    readingMinutes: 3,
    url: null,
    demo: true,
  },
];

export const isVideoPublished = (video: Video) => video.src !== null;
export const isArticlePublished = (article: Article) => article.url !== null && article.publishedAt !== null;
