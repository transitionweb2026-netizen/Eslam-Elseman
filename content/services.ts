import type { ImageKey } from "./images";
import type { Localized } from "./types";

export type ServiceCategory = "laparoscopic" | "general" | "anorectal" | "minor";

/** General facts shown in the procedure popup. Always phrased as "usually". */
export type ServiceFacts = {
  anaesthesia: Localized;
  duration: Localized;
  stay: Localized;
  recovery: Localized;
};

export type ServiceDetails = {
  /**
   * DEMO CONTENT — general patient-education copy written to show the layout.
   * It is not the doctor's approved text. Replace it, then set `demo: false`.
   */
  demo: boolean;
  /** Detailed description (popup). */
  overview: Localized;
  /** What the procedure involves, step by step. */
  steps: Localized<string[]>;
  facts: ServiceFacts;
  benefits: Localized<string[]>;
  faq: { q: Localized; a: Localized }[];
};

export type Service = {
  id: string;
  category: ServiceCategory;
  /** Stays false until the doctor confirms he offers this procedure. */
  confirmed: boolean;
  name: Localized;
  /** Short description for cards. */
  summary: Localized;
  /** Key in content/images.ts. */
  image: ImageKey;
  details: ServiceDetails;
};

export const serviceCategories: { id: ServiceCategory; label: Localized; image: ImageKey }[] = [
  { id: "laparoscopic", label: { ar: "جراحة المناظير", en: "Laparoscopic" }, image: "area-laparoscopic" },
  { id: "general", label: { ar: "جراحة عامة", en: "General surgery" }, image: "area-general" },
  { id: "anorectal", label: { ar: "الشرج والمستقيم", en: "Anorectal" }, image: "area-anorectal" },
  { id: "minor", label: { ar: "جراحات صغرى", en: "Minor procedures" }, image: "area-minor" },
];

/** Procedures shown in the home page's "selected procedures" section, in order. */
export const featuredServiceIds = [
  "lap-cholecystectomy",
  "lap-hernia",
  "appendectomy",
  "thyroid",
  "anorectal",
  "pilonidal",
];

/**
 * Indicative procedure list for a general & laparoscopic surgeon.
 * Every entry is unconfirmed until the doctor reviews the list, and every
 * `details` block is DEMO content (general education, not claims about results).
 */
export const services: Service[] = [
  {
    id: "lap-cholecystectomy",
    category: "laparoscopic",
    confirmed: false,
    name: { ar: "استئصال المرارة بالمنظار", en: "Laparoscopic gallbladder removal" },
    summary: {
      ar: "إجراء شائع لعلاج حصوات المرارة المسببة للأعراض والتهاباتها المتكررة، ويُجرى عادةً من خلال فتحات صغيرة في جدار البطن.",
      en: "A common procedure for symptomatic gallstones and recurrent gallbladder inflammation, usually performed through a few small openings in the abdominal wall.",
    },
    image: "svc-lap-cholecystectomy",
    details: {
      demo: true,
      overview: {
        ar: "تخزّن المرارة العصارة الصفراوية التي يفرزها الكبد. وعندما تتكوّن بداخلها حصوات قد تسدّ مخرجها فتسبب نوبات ألم تحت الضلوع اليمنى أو غثياناً أو التهاباً. ويُعد استئصال المرارة العلاج المعتاد للحصوات المسببة للأعراض، ويُجرى في أغلب الحالات بالمنظار: كاميرا دقيقة وأدوات رفيعة تعمل عبر فتحات صغيرة بدلاً من شق واحد كبير. وبعد العملية تستمر العصارة في الوصول من الكبد إلى الأمعاء مباشرة.",
        en: "The gallbladder stores bile made by the liver. When stones form inside it they can block its outlet, causing bouts of pain under the right ribs, nausea or inflammation. Removing the gallbladder is the usual treatment for stones that cause symptoms, and in most cases it is done laparoscopically: a slim camera and fine instruments work through a few small openings instead of one large incision. Afterwards, bile keeps flowing from the liver straight into the intestine.",
      },
      steps: {
        ar: [
          "تقييم بالفحص السريري وتحاليل الدم والموجات فوق الصوتية على البطن.",
          "تحت التخدير الكلي تُجرى ثلاث أو أربع فتحات صغيرة في البطن.",
          "تُفصل المرارة بعناية تحت الرؤية المكبّرة للكاميرا ثم تُستخرج من إحدى الفتحات.",
          "تُغلق الفتحات بغرز دقيقة أو لاصق جلدي، ويُتفق على خطة التعافي.",
        ],
        en: [
          "Assessment with a clinical examination, blood tests and an abdominal ultrasound.",
          "Under general anaesthesia, three or four small openings are made in the abdomen.",
          "The gallbladder is freed carefully under the camera's magnified view and removed through one opening.",
          "The openings are closed with fine stitches or skin glue, and a recovery plan is agreed.",
        ],
      },
      facts: {
        anaesthesia: { ar: "كلي", en: "General" },
        duration: { ar: "عادةً من ساعة إلى ساعتين", en: "Usually 1–2 hours" },
        stay: { ar: "اليوم نفسه أو ليلة واحدة", en: "Same day or one night" },
        recovery: { ar: "النشاط الخفيف خلال أسبوع إلى أسبوعين تقريباً", en: "Light activity within about 1–2 weeks" },
      },
      benefits: {
        ar: [
          "جروح صغيرة وألم أقل عادةً بعد العملية",
          "إقامة أقصر في المستشفى مقارنة بالجراحة المفتوحة",
          "عودة أسرع إلى الأنشطة اليومية",
          "ندبات صغيرة تخف مع الوقت",
        ],
        en: [
          "Small incisions and usually less pain after surgery",
          "A shorter hospital stay than open surgery",
          "A quicker return to daily activities",
          "Small scars that fade with time",
        ],
      },
      faq: [
        {
          q: { ar: "هل يمكن العيش بشكل طبيعي بدون مرارة؟", en: "Can I live normally without a gallbladder?" },
          a: {
            ar: "نعم. تستمر العصارة الصفراوية في الوصول إلى الأمعاء من الكبد مباشرة. وقد يلاحظ البعض ليونة في البراز بعد الوجبات الدسمة لفترة، وعادةً ما تزول.",
            en: "Yes. Bile still reaches the intestine directly from the liver. Some people notice looser stools after fatty meals for a while, which usually settles.",
          },
        },
        {
          q: { ar: "هل يمكن أن تتحول العملية إلى جراحة مفتوحة؟", en: "Could the operation become open surgery?" },
          a: {
            ar: "في حالات قليلة، إذا كان الالتهاب شديداً أو التشريح غير واضح بما يجعل الجراحة المفتوحة الخيار الأكثر أماناً. ويُناقش هذا الاحتمال معك مسبقاً.",
            en: "Occasionally — if severe inflammation or unclear anatomy makes open surgery the safer choice. This possibility is discussed with you beforehand.",
          },
        },
      ],
    },
  },
  {
    id: "lap-hernia",
    category: "laparoscopic",
    confirmed: false,
    name: { ar: "إصلاح الفتق بالمنظار", en: "Laparoscopic hernia repair" },
    summary: {
      ar: "إصلاح الفتق الإربي وبعض أنواع فتق جدار البطن بالمنظار، مع تدعيم المنطقة بشبكة جراحية عندما تكون مناسبة.",
      en: "Repair of inguinal and selected abdominal-wall hernias through keyhole access, reinforced with surgical mesh where appropriate.",
    },
    image: "svc-lap-hernia",
    details: {
      demo: true,
      overview: {
        ar: "يحدث الفتق عندما يبرز جزء من محتويات البطن عبر نقطة ضعف في جدار البطن، وغالباً في منطقة الإربية أعلى الفخذ، فيظهر انتفاخ قد يؤلم أو يكبر مع الوقت. وفي الإصلاح بالمنظار يُوصل إلى منطقة الضعف من الداخل عبر فتحات صغيرة: يُعاد الفتق إلى مكانه ويُدعَّم الجدار بشبكة جراحية خفيفة. وكثيراً ما يمكن إصلاح الفتق في الجانبين خلال الجلسة نفسها.",
        en: "A hernia happens when part of the abdominal contents pushes through a weak spot in the abdominal wall — often in the groin — causing a bulge that may ache or grow over time. In laparoscopic repair the weak area is reached from the inside through small openings: the hernia is returned to its place and the wall is reinforced with a lightweight surgical mesh. Hernias on both sides can often be repaired in the same session.",
      },
      steps: {
        ar: [
          "فحص لتأكيد الفتق، مع الأشعة عند الحاجة.",
          "تحت التخدير الكلي تُجرى فتحات صغيرة حول السرة.",
          "يُعاد الفتق إلى داخل البطن وتُثبَّت شبكة فوق منطقة الضعف.",
          "تُغلق الفتحات، وعادةً ما تمشي في اليوم نفسه.",
        ],
        en: [
          "An examination to confirm the hernia, with imaging when needed.",
          "Under general anaesthesia, small openings are made around the navel.",
          "The hernia is returned to the abdomen and a mesh is placed over the weak area.",
          "The openings are closed, and you are usually walking the same day.",
        ],
      },
      facts: {
        anaesthesia: { ar: "كلي", en: "General" },
        duration: { ar: "عادةً من ساعة إلى ساعتين", en: "Usually 1–2 hours" },
        stay: { ar: "غالباً في اليوم نفسه", en: "Often the same day" },
        recovery: { ar: "تجنّب حمل الأوزان الثقيلة لعدة أسابيع", en: "No heavy lifting for a few weeks" },
      },
      benefits: {
        ar: [
          "جروح صغيرة بعيدة عن منطقة الإربية",
          "إمكانية إصلاح الجانبين معاً في أغلب الحالات",
          "ألم أقل عادةً وعودة أسرع إلى العمل",
          "تدعيم بالشبكة لتقليل احتمال عودة الفتق",
        ],
        en: [
          "Small incisions away from the groin",
          "Both sides can often be repaired together",
          "Usually less pain and a faster return to work",
          "Mesh reinforcement to lower the chance of recurrence",
        ],
      },
      faq: [
        {
          q: { ar: "هل يختفي الفتق من تلقاء نفسه؟", en: "Does a hernia go away on its own?" },
          a: {
            ar: "لا، الفتق لا يلتئم وحده. قد تُتابع بعض الفتوق الصغيرة قليلة الأعراض، لكن الفتق الذي يصبح صلباً أو مؤلماً أو لا يعود إلى مكانه يحتاج إلى تقييم عاجل.",
            en: "No — a hernia does not heal by itself. Some small hernias with few symptoms can be watched, but one that becomes hard, painful or cannot be pushed back needs urgent assessment.",
          },
        },
        {
          q: { ar: "هل الشبكة الجراحية آمنة؟", en: "Is the mesh safe?" },
          a: {
            ar: "تُستخدم الشبكات الجراحية على نطاق واسع في إصلاح الفتق لأنها تقلل احتمال عودته، وتُناقش ملاءمتها لحالتك خلال الاستشارة.",
            en: "Surgical mesh is widely used in hernia repair because it lowers the chance of the hernia coming back. Whether it suits your case is discussed at the consultation.",
          },
        },
      ],
    },
  },
  {
    id: "appendectomy",
    category: "laparoscopic",
    confirmed: false,
    name: { ar: "استئصال الزائدة الدودية", en: "Appendectomy" },
    summary: {
      ar: "علاج التهاب الزائدة الدودية بالمنظار أو بالجراحة المفتوحة، وفق ما يناسب طبيعة الحالة.",
      en: "Treatment of appendicitis, laparoscopically or through open surgery depending on the case.",
    },
    image: "svc-appendectomy",
    details: {
      demo: true,
      overview: {
        ar: "التهاب الزائدة الدودية هو التهاب في كيس صغير متصل بالأمعاء الغليظة. ويبدأ عادةً بألم حول السرة ينتقل إلى أسفل البطن من الجهة اليمنى، وكثيراً ما يصاحبه ارتفاع في الحرارة أو غثيان أو فقدان للشهية. ولأن الزائدة الملتهبة قد تنفجر، فإنها تُستأصل عادةً دون تأخير. وتُجرى أغلب عمليات استئصال الزائدة اليوم بالمنظار، ما يتيح أيضاً فحص باقي تجويف البطن.",
        en: "Appendicitis is inflammation of the appendix, a small pouch attached to the large intestine. It typically starts as pain around the navel that moves to the lower right abdomen, often with fever, nausea or loss of appetite. Because an inflamed appendix can burst, it is usually removed without delay. Most appendectomies today are done laparoscopically, which also lets the surgeon look at the rest of the abdomen.",
      },
      steps: {
        ar: [
          "التشخيص بالفحص وتحاليل الدم والأشعة.",
          "تحت التخدير الكلي يُوصل إلى الزائدة عبر فتحات صغيرة، أو عبر شق صغير عند الحاجة.",
          "تُغلق الزائدة من قاعدتها ثم تُستأصل.",
          "تُعطى المضادات الحيوية والمسكنات حسب الحاجة، وتبدأ الأكل تدريجياً.",
        ],
        en: [
          "Diagnosis through examination, blood tests and imaging.",
          "Under general anaesthesia, the appendix is reached through small openings — or a small incision when needed.",
          "The appendix is sealed at its base and removed.",
          "Antibiotics and pain relief are given as needed, and eating is resumed gradually.",
        ],
      },
      facts: {
        anaesthesia: { ar: "كلي", en: "General" },
        duration: { ar: "ساعة تقريباً في المعتاد", en: "Usually about an hour" },
        stay: { ar: "عادةً يوم إلى يومين", en: "Usually 1–2 days" },
        recovery: { ar: "معظم الأنشطة خلال أسبوع إلى ثلاثة أسابيع", en: "Most activities within 1–3 weeks" },
      },
      benefits: {
        ar: [
          "علاج مصدر الالتهاب نفسه",
          "الجراحة المبكرة تقلل خطر المضاعفات",
          "المنظار يتيح فحص تجويف البطن كاملاً",
          "جروح صغيرة وتعافٍ أسرع في أغلب الحالات",
        ],
        en: [
          "Treats the source of the inflammation",
          "Early surgery lowers the risk of complications",
          "Keyhole access allows a look at the whole abdomen",
          "Small incisions and a quicker recovery in most cases",
        ],
      },
      faq: [
        {
          q: { ar: "هل يعني ألم الجانب الأيمن التهاب الزائدة دائماً؟", en: "Is right-sided abdominal pain always appendicitis?" },
          a: {
            ar: "لا، فهناك حالات كثيرة تسبب ألماً مشابهاً. لكن الألم الذي يزداد، خاصة مع الحرارة أو القيء، يحتاج إلى تقييم في اليوم نفسه.",
            en: "No — many conditions cause similar pain. But pain that keeps getting worse, especially with fever or vomiting, should be assessed the same day.",
          },
        },
        {
          q: { ar: "هل يحتاج الجسم إلى الزائدة؟", en: "Do I need my appendix?" },
          a: {
            ar: "يعيش الإنسان حياة طبيعية بدونها، ولا يؤثر استئصالها على الهضم.",
            en: "People live normally without it, and removing it does not affect digestion.",
          },
        },
      ],
    },
  },
  {
    id: "diagnostic-laparoscopy",
    category: "laparoscopic",
    confirmed: false,
    name: { ar: "المنظار التشخيصي", en: "Diagnostic laparoscopy" },
    summary: {
      ar: "فحص مباشر لتجويف البطن بالمنظار للمساعدة في تشخيص بعض حالات ألم البطن غير المفسَّر، وقد يُستكمل علاجياً في الجلسة نفسها عند الحاجة.",
      en: "A direct look inside the abdomen with a camera to help diagnose some cases of unexplained abdominal pain — and, when needed, to treat in the same session.",
    },
    image: "svc-diagnostic-laparoscopy",
    details: {
      demo: true,
      overview: {
        ar: "عندما لا تفسّر الفحوصات والتحاليل والأشعة أعراضاً مثل ألم البطن أو الحوض المستمر، يتيح المنظار التشخيصي للجرّاح رؤية تجويف البطن مباشرة. فالكاميرا التي تمر عبر فتحة صغيرة تُظهر الأعضاء بوضوح، ويمكن أخذ عينات منها، كما يمكن علاج بعض ما يُكتشف خلال الجلسة نفسها.",
        en: "When symptoms such as persistent abdominal or pelvic pain are not explained by examination, tests and imaging, a diagnostic laparoscopy lets the surgeon look directly inside the abdomen. A camera passed through a small opening shows the organs clearly; samples can be taken, and some of what is found can be treated in the same session.",
      },
      steps: {
        ar: [
          "مراجعة الفحوصات والأشعة السابقة لتحديد ما نبحث عنه.",
          "تحت التخدير الكلي تُدخل الكاميرا عبر فتحة صغيرة قرب السرة.",
          "تُفحص الأعضاء، وتُؤخذ عينات عند الفائدة.",
          "تُشرح لك النتائج والخطوات التالية بعد الإفاقة.",
        ],
        en: [
          "A review of previous tests and imaging to define the question to answer.",
          "Under general anaesthesia, a camera is passed through a small opening near the navel.",
          "The organs are examined, and samples are taken when useful.",
          "Findings and next steps are explained once you are awake.",
        ],
      },
      facts: {
        anaesthesia: { ar: "كلي", en: "General" },
        duration: { ar: "غالباً أقل من ساعة", en: "Often under an hour" },
        stay: { ar: "عادةً في اليوم نفسه", en: "Usually the same day" },
        recovery: { ar: "يتحسن أغلب المرضى خلال أيام", en: "Most people feel well within a few days" },
      },
      benefits: {
        ar: [
          "رؤية مباشرة عندما لا تحسم الأشعة التشخيص",
          "عينات تساعد على تشخيص دقيق",
          "إمكانية علاج بعض ما يُكتشف في الجلسة نفسها",
          "فتحة أو فتحتان صغيرتان في أغلب الحالات",
        ],
        en: [
          "A direct view when imaging is inconclusive",
          "Samples for a precise diagnosis",
          "Some findings can be treated in the same session",
          "Only one or two small openings in most cases",
        ],
      },
      faq: [
        {
          q: { ar: "هل أعرف النتيجة مباشرة؟", en: "Will I know the result straight away?" },
          a: {
            ar: "يستطيع الجرّاح عادةً أن يخبرك بما رآه بعد الإجراء، أما نتائج العينات فتستغرق بضعة أيام.",
            en: "The surgeon can usually tell you what was seen after the procedure. Results of any samples take a few days.",
          },
        },
        {
          q: { ar: "هل يحتاج إلى تحضير مثل أي عملية؟", en: "Does it need the usual preparation?" },
          a: {
            ar: "نعم، فهو إجراء تحت التخدير الكلي، لذا ينطبق عليه التحضير المعتاد: الصيام والتحاليل ومراجعة أدويتك.",
            en: "Yes. It is done under general anaesthesia, so the usual preparation applies — fasting, tests and a review of your medications.",
          },
        },
      ],
    },
  },
  {
    id: "open-hernia",
    category: "general",
    confirmed: false,
    name: { ar: "إصلاح الفتق بالجراحة المفتوحة", en: "Open hernia repair" },
    summary: {
      ar: "للفتق السُّري والإربي والفتق الجراحي بعد العمليات السابقة، باختيار الطريقة الأنسب لحجم الفتق وحالة المريض.",
      en: "For umbilical, inguinal and incisional hernias, choosing the technique that best suits the hernia and the patient.",
    },
    image: "svc-open-hernia",
    details: {
      demo: true,
      overview: {
        ar: "تظل الجراحة المفتوحة خياراً ممتازاً لكثير من أنواع الفتق، مثل الفتق السُّري والإربي والفتق الجراحي بعد عمليات سابقة. فمن خلال شق فوق الفتق مباشرة تُعاد محتوياته إلى البطن، وتُغلق منطقة الضعف بالغرز أو تُدعَّم بشبكة جراحية. وبحسب نوع الفتق وحالتك الصحية قد تُجرى بالتخدير الموضعي أو النصفي أو الكلي.",
        en: "Open repair remains an excellent option for many hernias — umbilical, inguinal and incisional hernias after previous surgery. Through an incision directly over the hernia, its contents are returned to the abdomen and the weak area is closed with stitches or reinforced with mesh. Depending on the hernia and your health, it may be done under local, regional or general anaesthesia.",
      },
      steps: {
        ar: [
          "فحص الفتق، مع موجات فوق صوتية أو أشعة مقطعية عند الحاجة.",
          "يُجرى شق فوق الفتق مباشرة.",
          "تُعاد المحتويات ويُصلح الجدار بالغرز أو الشبكة.",
          "يُغلق الجرح، وعادةً ما تعود إلى البيت في اليوم نفسه.",
        ],
        en: [
          "Examination of the hernia, with an ultrasound or CT scan when needed.",
          "An incision is made directly over the hernia.",
          "The contents are returned and the wall is repaired with stitches or mesh.",
          "The wound is closed, and you usually go home the same day.",
        ],
      },
      facts: {
        anaesthesia: { ar: "موضعي أو نصفي أو كلي", en: "Local, regional or general" },
        duration: { ar: "ساعة تقريباً في المعتاد", en: "Usually about an hour" },
        stay: { ar: "غالباً في اليوم نفسه", en: "Often the same day" },
        recovery: { ar: "تجنّب حمل الأوزان الثقيلة لعدة أسابيع", en: "No heavy lifting for a few weeks" },
      },
      benefits: {
        ar: [
          "مناسبة لأنواع وأحجام كثيرة من الفتق",
          "يمكن إجراؤها بالتخدير الموضعي أو النصفي في حالات مختارة",
          "تقنية راسخة وواسعة الاستخدام",
          "وصول مباشر يفيد بعد العمليات السابقة في البطن",
        ],
        en: [
          "Suitable for many hernia types and sizes",
          "Possible under local or regional anaesthesia in selected cases",
          "A long-established, widely used technique",
          "Direct access, useful after previous abdominal surgery",
        ],
      },
      faq: [
        {
          q: { ar: "المفتوحة أم المنظار، أيهما أفضل؟", en: "Open or laparoscopic — which is better?" },
          a: {
            ar: "كلتاهما طريقة معتمدة، ويتوقف الاختيار على نوع الفتق وحجمه والعمليات السابقة وحالتك الصحية، ويُتخذ القرار معك.",
            en: "Both are established approaches. The choice depends on the hernia's type and size, any previous surgery and your general health — and it is made with you.",
          },
        },
        {
          q: { ar: "متى يكون الفتق حالة طارئة؟", en: "When is a hernia an emergency?" },
          a: {
            ar: "إذا أصبح مؤلماً وصلباً ولا يعود إلى مكانه، أو صاحبه قيء، فتوجّه إلى الطوارئ فوراً.",
            en: "If it becomes painful and hard, cannot be pushed back, or comes with vomiting — go to the emergency department immediately.",
          },
        },
      ],
    },
  },
  {
    id: "thyroid",
    category: "general",
    confirmed: false,
    name: { ar: "جراحات الغدة الدرقية", en: "Thyroid surgery" },
    summary: {
      ar: "التقييم الجراحي لعُقيدات وتضخم الغدة الدرقية، والاستئصال الجزئي أو الكلي عند وجود دواعٍ لذلك.",
      en: "Surgical assessment of thyroid nodules and goitre, with partial or total removal when indicated.",
    },
    image: "svc-thyroid",
    details: {
      demo: true,
      overview: {
        ar: "الغدة الدرقية غدة على شكل فراشة في مقدمة الرقبة تنظّم عمليات الأيض في الجسم. والعُقيدات والتضخم شائعة، وأغلبها حميد. ويُلجأ إلى الجراحة عندما تكون العُقيدة مثيرة للشك أو تؤكد العينة ذلك، أو عندما تضغط الغدة على القصبة الهوائية أو المريء، أو في بعض حالات فرط النشاط. ويُستأصل جزء من الغدة أو الغدة كاملة عبر شق في إحدى ثنيات الجلد الطبيعية في الرقبة.",
        en: "The thyroid is a butterfly-shaped gland in the front of the neck that regulates metabolism. Nodules and enlargement (goitre) are common, and most are benign. Surgery is considered when a nodule is suspicious or confirmed on biopsy, when the gland presses on the windpipe or food pipe, or in some cases of overactivity. Part or all of the gland is removed through an incision placed in a natural crease of the neck.",
      },
      steps: {
        ar: [
          "تقييم بالموجات فوق الصوتية وتحاليل الهرمونات، مع عينة بالإبرة الدقيقة عند الحاجة.",
          "تحت التخدير الكلي يُجرى شق في إحدى ثنيات الرقبة الطبيعية.",
          "يُستأصل جزء من الغدة أو كلها مع الحفاظ على أعصاب الصوت والغدد جارات الدرقية.",
          "يُتابَع الصوت ومستوى الكالسيوم بعد العملية، وتُحدد تحاليل المتابعة.",
        ],
        en: [
          "Assessment with ultrasound, hormone tests and, when needed, a fine-needle biopsy.",
          "Under general anaesthesia, an incision is made in a natural crease of the neck.",
          "Part or all of the gland is removed while protecting the voice nerves and parathyroid glands.",
          "Voice and calcium levels are checked afterwards, and follow-up blood tests are arranged.",
        ],
      },
      facts: {
        anaesthesia: { ar: "كلي", en: "General" },
        duration: { ar: "عادةً من ساعة إلى ثلاث ساعات", en: "Usually 1–3 hours" },
        stay: { ar: "ليلة واحدة في الغالب", en: "Usually one night" },
        recovery: { ar: "معظم الأنشطة اليومية خلال أسبوعين تقريباً", en: "Most daily activities within about 2 weeks" },
      },
      benefits: {
        ar: [
          "التخلص من أعراض الضغط في الرقبة",
          "تشخيص نهائي من النسيج المستأصل",
          "شق مخفي في ثنية طبيعية من الجلد",
          "خطة متابعة واضحة لمستوى الهرمونات",
        ],
        en: [
          "Relief from pressure symptoms in the neck",
          "A definite diagnosis from the removed tissue",
          "An incision hidden in a natural skin crease",
          "A clear follow-up plan for hormone levels",
        ],
      },
      faq: [
        {
          q: { ar: "هل تحتاج كل عُقيدة درقية إلى جراحة؟", en: "Does every thyroid nodule need surgery?" },
          a: {
            ar: "لا. أغلب العُقيدات حميدة، وكثير منها يحتاج فقط إلى متابعة دورية بالموجات فوق الصوتية.",
            en: "No. Most nodules are benign, and many only need periodic ultrasound follow-up.",
          },
        },
        {
          q: { ar: "هل سأحتاج إلى أقراص بعد العملية؟", en: "Will I need tablets afterwards?" },
          a: {
            ar: "بعد الاستئصال الكلي يلزم قرص يومي من هرمون الغدة مدى الحياة، أما بعد الاستئصال الجزئي فتُحدد التحاليل مدى الحاجة إليه.",
            en: "After total removal, a daily thyroid hormone tablet is needed for life. After partial removal, blood tests show whether one is needed.",
          },
        },
      ],
    },
  },
  {
    id: "breast",
    category: "general",
    confirmed: false,
    name: { ar: "جراحات الثدي الحميدة", en: "Benign breast surgery" },
    summary: {
      ar: "تقييم كتل الثدي جراحياً، واستئصال الكتل والأكياس الحميدة بعد إجراء الفحوصات اللازمة.",
      en: "Surgical assessment of breast lumps, and excision of benign lumps and cysts after the necessary investigations.",
    },
    image: "svc-breast",
    details: {
      demo: true,
      overview: {
        ar: "تتضح حميدة أغلب كتل الثدي، مثل الورم الليفي الغدي أو الأكياس أو التغيرات الطبيعية في نسيج الثدي. وتُقيَّم كل كتلة بالفحص السريري والأشعة، مع عينة بالإبرة عند الحاجة. ويُقترح الاستئصال الجراحي عندما تكبر الكتلة أو تسبب إزعاجاً أو عندما يلزم تأكيد التشخيص، مع تخطيط موضع الشق للحصول على أفضل نتيجة جمالية.",
        en: "Most breast lumps turn out to be benign — fibroadenomas, cysts or areas of normal breast change. Every lump is assessed with a clinical examination and imaging, with a needle biopsy when needed. Removal is offered when a lump is growing, causing discomfort, or when the diagnosis needs confirming, with the incision planned for the best cosmetic result.",
      },
      steps: {
        ar: [
          "فحص سريري مع موجات فوق صوتية أو ماموجرام.",
          "عينة بالإبرة عند الحاجة إلى تأكيد التشخيص.",
          "استئصال الكتلة عبر شق مخطط بعناية.",
          "يُرسل النسيج للتحليل وتُراجع النتائج معك.",
        ],
        en: [
          "A clinical examination with ultrasound or mammography.",
          "A needle biopsy when the diagnosis needs to be confirmed.",
          "Removal of the lump through a carefully placed incision.",
          "The tissue is sent for analysis and the results are reviewed with you.",
        ],
      },
      facts: {
        anaesthesia: { ar: "موضعي أو كلي", en: "Local or general" },
        duration: { ar: "عادةً أقل من ساعة", en: "Usually under an hour" },
        stay: { ar: "عادةً في اليوم نفسه", en: "Usually the same day" },
        recovery: { ar: "العودة لمعظم الأنشطة خلال أيام", en: "Back to most activities within days" },
      },
      benefits: {
        ar: [
          "تشخيص نهائي للكتلة المستأصلة",
          "التخلص من الإزعاج أو من كتلة تكبر",
          "موضع شق مدروس من الناحية الجمالية",
          "اطمئنان مع خطة متابعة واضحة",
        ],
        en: [
          "A definite diagnosis of the removed lump",
          "Relief from discomfort or a growing lump",
          "Incision placement planned for appearance",
          "Peace of mind, with a clear follow-up plan",
        ],
      },
      faq: [
        {
          q: { ar: "هل يجب استئصال كل كتلة في الثدي؟", en: "Does every breast lump need to be removed?" },
          a: {
            ar: "لا. كثير من الكتل الحميدة يحتاج فقط إلى متابعة، ويُتخذ القرار بعد تقييم كامل.",
            en: "No. Many benign lumps only need monitoring. The decision follows a full assessment.",
          },
        },
        {
          q: { ar: "هل سيتغير شكل الثدي؟", en: "Will the shape of the breast change?" },
          a: {
            ar: "في أغلب الكتل الحميدة الصغيرة يكون التغير بسيطاً، ويُشرح لك ما تتوقعه في حالتك قبل العملية.",
            en: "For most small benign lumps the change is minimal. What to expect in your case is explained before surgery.",
          },
        },
      ],
    },
  },
  {
    id: "anorectal",
    category: "anorectal",
    confirmed: false,
    name: { ar: "البواسير والشرخ والناسور الشرجي", en: "Haemorrhoids, fissure & fistula" },
    summary: {
      ar: "تشخيص وعلاج أمراض الشرج الشائعة، بدءاً من العلاج التحفظي ووصولاً إلى الجراحة عند الحاجة.",
      en: "Diagnosis and treatment of common anorectal conditions, from conservative care to surgery when needed.",
    },
    image: "svc-anorectal",
    details: {
      demo: true,
      overview: {
        ar: "البواسير والشرخ والناسور الشرجي حالات شائعة وقابلة للعلاج. ويتحسن كثير منها بإجراءات بسيطة، مثل زيادة الألياف والسوائل والملينات والعلاج الموضعي. وعندما تستمر الأعراض أو تتكرر تتدرج الخيارات من إجراءات بسيطة في العيادة إلى الجراحة، بحسب الحالة ودرجتها. ويأتي الفحص الدقيق أولاً، لأن النزيف أو الألم قد يكون لهما أسباب أخرى.",
        en: "Haemorrhoids, anal fissures and fistulas are common and treatable. Many improve with simple measures — more fibre and fluids, stool softeners and topical treatment. When symptoms persist or return, options range from simple clinic procedures to surgery, chosen according to the condition and its severity. A careful examination comes first, because bleeding or pain can have other causes.",
      },
      steps: {
        ar: [
          "فحص يراعي الخصوصية للوصول إلى تشخيص دقيق.",
          "علاج تحفظي أولاً: النظام الغذائي والملينات والعلاج الموضعي.",
          "إجراء أو جراحة عند استمرار الأعراض بما يناسب الحالة.",
          "تعليمات واضحة للعناية بعد الإجراء وزيارة متابعة.",
        ],
        en: [
          "A private, respectful examination to reach a precise diagnosis.",
          "Conservative treatment first: diet, stool softeners and topical care.",
          "A procedure or surgery when symptoms persist, matched to the condition.",
          "Clear aftercare instructions and a follow-up visit.",
        ],
      },
      facts: {
        anaesthesia: { ar: "بحسب الإجراء", en: "Depends on the procedure" },
        duration: { ar: "عادةً أقل من ساعة", en: "Usually under an hour" },
        stay: { ar: "عادةً في اليوم نفسه", en: "Usually the same day" },
        recovery: { ar: "من أسبوع إلى ثلاثة أسابيع بحسب الإجراء", en: "About 1–3 weeks, depending on the procedure" },
      },
      benefits: {
        ar: [
          "خطة متدرجة تبدأ بأبسط الخيارات",
          "كثير من الحالات يتحسن دون جراحة",
          "علاج دائم للحالات المستمرة",
          "رعاية تحترم خصوصيتك في كل خطوة",
        ],
        en: [
          "A step-by-step plan that starts with the simplest option",
          "Many cases improve without surgery",
          "Lasting treatment for persistent cases",
          "Care that respects your privacy throughout",
        ],
      },
      faq: [
        {
          q: { ar: "هل النزيف من الشرج سببه البواسير دائماً؟", en: "Is rectal bleeding always haemorrhoids?" },
          a: {
            ar: "لا. يجب أن يقيّم الطبيب أي نزيف، وقد يُنصح أحياناً بفحوص إضافية مثل منظار القولون.",
            en: "No. Any bleeding should be assessed by a doctor; sometimes further tests such as a colonoscopy are recommended.",
          },
        },
        {
          q: { ar: "هل الجراحة مؤلمة جداً؟", en: "Is surgery very painful?" },
          a: {
            ar: "من المتوقع وجود بعض الألم، وتساعد المسكنات والملينات والجلوس في الماء الدافئ، وتُصمم الخطة بحسب الإجراء.",
            en: "Some discomfort is expected. Pain relief, stool softeners and warm sitz baths help, and the plan is tailored to the procedure.",
          },
        },
      ],
    },
  },
  {
    id: "pilonidal",
    category: "anorectal",
    confirmed: false,
    name: { ar: "الناسور العصعصي (الشعرة الدفينة)", en: "Pilonidal sinus" },
    summary: {
      ar: "العلاج الجراحي للخراج والناسور العصعصي، مع خطة واضحة للعناية بالجرح والمتابعة.",
      en: "Surgical treatment of pilonidal abscess and sinus, with a clear wound-care and follow-up plan.",
    },
    image: "svc-pilonidal",
    details: {
      demo: true,
      overview: {
        ar: "الناسور العصعصي قناة صغيرة في الجلد أعلى الشق بين الأليتين، كثيراً ما يتجمع فيها الشعر، وقد تلتهب فتكوّن خراجاً مؤلماً. ويُصرَّف الخراج الحاد أولاً لتخفيف الألم، أما العلاج الدائم فيكون باستئصال القناة، ثم يُغلق الجرح، أحياناً بسديلة تُبعد الندبة عن خط المنتصف، أو يُترك ليلتئم تدريجياً، بحسب الحالة.",
        en: "A pilonidal sinus is a small channel in the skin at the top of the buttock crease, often containing hair, which can become infected and form a painful abscess. An acute abscess is drained first to relieve the pain. Lasting treatment removes the sinus tract; the wound is then closed — sometimes with a flap that moves the scar away from the midline — or left open to heal gradually, depending on the case.",
      },
      steps: {
        ar: [
          "فحص لتقييم الناسور ووجود التهاب نشط.",
          "تصريف الخراج أولاً إن وُجد التهاب حاد.",
          "استئصال القناة مع اختيار طريقة الإغلاق المناسبة لحالتك.",
          "خطة للعناية بالجرح مع نصائح النظافة وإزالة الشعر.",
        ],
        en: [
          "An examination to assess the sinus and any active infection.",
          "Drainage first if there is an acute abscess.",
          "Removal of the sinus tract, with the closure method chosen for your case.",
          "A wound-care plan with advice on hygiene and hair removal.",
        ],
      },
      facts: {
        anaesthesia: { ar: "موضعي أو نصفي أو كلي", en: "Local, spinal or general" },
        duration: { ar: "عادةً أقل من ساعة", en: "Usually under an hour" },
        stay: { ar: "عادةً في اليوم نفسه", en: "Usually the same day" },
        recovery: { ar: "من أسبوعين إلى عدة أسابيع بحسب طريقة الإغلاق", en: "Two weeks to several weeks, depending on the closure" },
      },
      benefits: {
        ar: [
          "إزالة مصدر الالتهابات المتكررة",
          "طريقة إغلاق تناسب حالتك",
          "خطة واضحة وعملية للعناية بالجرح",
          "نصائح تساعد على تقليل احتمال العودة",
        ],
        en: [
          "Removes the source of repeated infections",
          "A closure method matched to your case",
          "A clear, practical wound-care plan",
          "Advice that helps lower the chance of recurrence",
        ],
      },
      faq: [
        {
          q: { ar: "هل يمكن أن يعود الناسور؟", en: "Can it come back?" },
          a: {
            ar: "قد يعود في بعض الحالات، وتساعد النظافة الجيدة وإزالة الشعر من المنطقة والالتزام بالمتابعة على تقليل احتمال ذلك.",
            en: "It can recur. Good hygiene, hair removal in the area and attending follow-up visits help reduce the risk.",
          },
        },
        {
          q: { ar: "متى أستطيع الجلوس والعودة إلى العمل؟", en: "When can I sit and go back to work?" },
          a: {
            ar: "يتوقف ذلك على طريقة الجراحة، ويعود كثيرون إلى الأعمال المكتبية خلال أسبوع إلى ثلاثة أسابيع.",
            en: "It depends on the technique. Many people return to desk work within one to three weeks.",
          },
        },
      ],
    },
  },
  {
    id: "minor-excisions",
    category: "minor",
    confirmed: false,
    name: { ar: "استئصال الأكياس الدهنية والزوائد الجلدية", en: "Cysts, lipomas & skin lesions" },
    summary: {
      ar: "إجراءات صغرى لاستئصال الأكياس الدهنية والأورام الشحمية والزوائد الجلدية الحميدة، وتتم عادةً بالتخدير الموضعي.",
      en: "Minor procedures to remove sebaceous cysts, lipomas and benign skin lesions, usually under local anaesthesia.",
    },
    image: "svc-minor-excisions",
    details: {
      demo: true,
      overview: {
        ar: "الأكياس الدهنية والأورام الشحمية والزوائد الجلدية الحميدة شائعة جداً، وتُستأصل عندما تكبر أو تسبب إزعاجاً أو تلتهب، أو لتأكيد التشخيص. ويُستأصل أغلبها في إجراء قصير بالتخدير الموضعي، وتعود إلى البيت بعده مباشرة، مع إرسال النسيج للتحليل عند الحاجة.",
        en: "Sebaceous cysts, lipomas and benign skin lesions are very common. They are removed when they grow, become uncomfortable or infected, or to confirm the diagnosis. Most are removed in a short procedure under local anaesthesia, and you go home straight afterwards; the tissue is sent for analysis when appropriate.",
      },
      steps: {
        ar: [
          "فحص الكتلة، مع موجات فوق صوتية للكتل الأعمق.",
          "تخدير موضعي للمنطقة.",
          "استئصال كامل يشمل جدار الكيس لتقليل احتمال عودته.",
          "غرز وضمادة، وتُزال الغرز عادةً بعد 7 إلى 14 يوماً.",
        ],
        en: [
          "Examination of the lesion, with an ultrasound for deeper lumps.",
          "Local anaesthetic to numb the area.",
          "Complete removal, including the cyst wall, to lower the chance of recurrence.",
          "Stitches and a dressing; stitches usually come out after 7–14 days.",
        ],
      },
      facts: {
        anaesthesia: { ar: "موضعي", en: "Local" },
        duration: { ar: "عادةً من 20 إلى 45 دقيقة", en: "Usually 20–45 minutes" },
        stay: { ar: "العودة إلى البيت في اليوم نفسه", en: "Home the same day" },
        recovery: { ar: "العودة للنشاط المعتاد خلال أيام في الغالب", en: "Usually back to normal within days" },
      },
      benefits: {
        ar: [
          "إجراء قصير بالتخدير الموضعي",
          "دون إقامة في المستشفى",
          "احتمال أقل للعودة مع الاستئصال الكامل",
          "تحليل النسيج المستأصل عند الحاجة",
        ],
        en: [
          "A short procedure under local anaesthesia",
          "No hospital stay",
          "Lower chance of recurrence with complete removal",
          "Analysis of the removed tissue when appropriate",
        ],
      },
      faq: [
        {
          q: { ar: "هل ستبقى ندبة؟", en: "Will there be a scar?" },
          a: {
            ar: "كل استئصال يترك ندبة، لكن الشق يُوضع على امتداد خطوط الجلد الطبيعية لتكون أصغر ما يمكن.",
            en: "Any excision leaves a scar, but incisions follow natural skin lines to keep it as small as possible.",
          },
        },
        {
          q: { ar: "هل يُستأصل الكيس الملتهب فوراً؟", en: "Can an infected cyst be removed straight away?" },
          a: {
            ar: "غالباً ما يُصرَّف الكيس الملتهب ويُعالج أولاً، ثم يُخطط لاستئصاله الكامل بعد زوال الالتهاب.",
            en: "An infected cyst is often drained and treated first; complete removal is usually planned once the infection has settled.",
          },
        },
      ],
    },
  },
];
