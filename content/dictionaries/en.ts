import type { Dictionary } from "./ar";

/** English copy. Mirrors the Arabic dictionary key for key. */
export const en: Dictionary = {
  meta: {
    title: "Dr. Islam El-Samman | General & Laparoscopic Surgery",
    description:
      "Dr. Islam El-Samman — general and laparoscopic surgery. A clear diagnosis, an honest explanation of your options, and a treatment and follow-up plan built around your case.",
    ogLocale: "en_US",
  },
  a11y: {
    skip: "Skip to content",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    primaryNav: "Primary navigation",
    footerNav: "Page links",
    backToTop: "Back to top",
    close: "Close",
    home: "Home",
    breadcrumb: "Breadcrumb",
  },
  language: { switchTo: "العربية", switchShort: "ع", switchLabel: "التبديل إلى العربية" },
  nav: {
    home: "Home",
    about: "About",
    services: "Services",
    videos: "Videos",
    articles: "Articles",
    contact: "Contact",
    book: "Book a visit",
  },
  pending: {
    short: "To be added",
    awaiting: "Awaiting the doctor's approval",
    unconfirmed: "Unconfirmed",
  },

  pages: {
    about: {
      label: "About the Doctor",
      description:
        "Meet Dr. Islam El-Samman — general and laparoscopic surgery — and his approach to diagnosis, explaining your options, and follow-up after surgery.",
      heading: "A surgeon who explains *before* he decides.",
      lead: "Get to know Dr. Islam El-Samman, his professional background, and the approach he follows with every patient — from the first consultation to the last follow-up.",
    },
    services: {
      label: "Services & Surgical Procedures",
      description:
        "Services and surgical procedures: laparoscopic surgery, general surgery, anorectal surgery and minor procedures — with a plain-language overview of each.",
      heading: "General & laparoscopic surgery, with a *clear* plan.",
      lead: "Explore the areas of surgical care, browse the procedure index, and know what to expect at every step of your care.",
    },
    videos: {
      label: "Medical Videos",
      description:
        "Plain-language medical videos on laparoscopic and general surgery, getting ready for an operation, and recovering afterwards.",
      heading: "See it *explained* before you decide.",
      lead: "Short videos explaining common surgical conditions, how to get ready for an operation and how to recover — in plain language.",
    },
    articles: {
      label: "Medical Articles",
      description: "Plain-language articles on common surgical conditions, getting ready for surgery, and aftercare.",
      heading: "*Reliable* knowledge, in plain language.",
      lead: "Educational articles on common surgical conditions and their treatment options, published after the doctor's review.",
    },
    contact: {
      label: "Contact & Appointments",
      description:
        "Book a consultation with Dr. Islam El-Samman: a quick WhatsApp booking form, clinic details, and answers to common questions before your visit.",
      heading: "Your first step *starts* here.",
      lead: "Send a booking request through WhatsApp, and find everything you need to know before visiting the clinic.",
    },
  },

  hero: {
    eyebrow: "General Surgery · Laparoscopic Surgery",
    titleLines: ["Precision in surgery.", "*Reassurance* for you."],
    lead: "Dr. Islam El-Samman provides care in general and laparoscopic surgery: a clear diagnosis, an honest explanation of your options, and a treatment plan built around your case.",
    primary: "Book a consultation",
    secondary: "Explore procedures",
    portraitPending: "Temporary photo until the doctor's portrait",
    portraitAlt: "Portrait of Dr. Islam El-Samman",
    ports: [
      { title: "General surgery", text: "Diagnosis & surgical treatment" },
      { title: "Laparoscopic surgery", text: "Small ports, not a large incision" },
      { title: "Post-op follow-up", text: "A clear, defined recovery plan" },
    ],
  },

  /** Contact panel on every hero: numbers and social networks. */
  dock: {
    label: "Contact numbers and social media",
    phone: "Call us",
    whatsapp: "WhatsApp us",
    social: "Follow us",
    newTab: "opens in a new tab",
    networks: { facebook: "Facebook", instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok" },
  },

  about: {
    eyebrow: "About the doctor",
    title: "Surgery is a *shared* decision — never a solitary step.",
    lead: "Dr. Islam El-Samman practises general and laparoscopic surgery. The approach is simple: you should understand your condition and every available option — surgical and non-surgical — before any decision is made.",
    more: "More about the doctor",
    dossier: {
      label: "Professional profile",
      rows: {
        name: "Name",
        specialty: "Specialty",
        title: "Academic title",
        qualifications: "Qualifications",
        memberships: "Memberships",
        hospitals: "Practice locations",
        experience: "Years of experience",
      },
      years: "years",
      footnote: "No professional detail is published until the doctor has approved and documented it.",
    },
  },

  credentials: {
    eyebrow: "Professional record",
    title: "Qualifications *& experience*.",
    intro: "Qualifications, memberships and practice locations appear here once approved and documented by the doctor — nothing is published without documentation.",
    hints: {
      title: "Current academic or professional title.",
      qualifications: "Degrees and certificates in surgery.",
      memberships: "Medical societies and professional bodies.",
      hospitals: "Hospitals and centres where he practises.",
      experience: "Years of surgical practice.",
    },
    /** What each card will list; shown until the doctor supplies the data. */
    outlineLabel: "You will find here",
    outline: {
      title: ["Current academic or professional title", "Department and place of work"],
      qualifications: ["Surgical degrees and the year of each", "Awarding university or body", "Accredited fellowships and training courses"],
      memberships: ["Registration with the medical syndicate", "Memberships of surgical societies"],
      hospitals: ["Hospitals and centres with their addresses", "Clinic and operating days at each place"],
      experience: ["Number of years in practice", "Areas of surgical focus"],
    },
    /** Cards that appear once the doctor's profile has these lists. */
    extra: {
      education: "Education",
      experience: "Professional experience",
      expertise: "Areas of expertise",
      achievements: "Achievements",
      gallery: "Photos",
    },
  },

  specialties: {
    eyebrow: "Surgical specialties",
    title: "Two disciplines. *One* approach.",
    intro: "Laparoscopic or open, the standard stays the same: the approach best suited to your case, after a careful diagnosis and a clear explanation.",
    laparoscopic: {
      tag: "Laparoscopy",
      title: "Laparoscopic surgery",
      body: "Performed through small openings that admit a slim camera and fine instruments instead of one large incision — whenever the condition allows it.",
      points: ["Gallbladder removal", "Hernia repair", "Appendectomy", "Diagnostic laparoscopy"],
      link: "Laparoscopic procedures",
    },
    general: {
      tag: "General Surgery",
      title: "General surgery",
      body: "Diagnosis and treatment of surgical conditions of the abdomen and abdominal wall, thyroid, breast and soft tissues — with open surgery when it is the most suitable option.",
      points: ["All types of hernia", "Thyroid", "Anorectal conditions", "Cysts & benign lumps"],
      link: "General surgery procedures",
    },
    areas: {
      eyebrow: "Areas of care",
      title: "Four areas. *One* index.",
      intro: "Each area takes you straight to its procedures in the services index.",
      count: "procedures",
      view: "View procedures",
      items: {
        laparoscopic: "Operations performed through small openings with a surgical camera, whenever the condition allows.",
        general: "Abdominal-wall, thyroid and breast surgery — with open surgery when it is the most suitable option.",
        anorectal: "Diagnosis and treatment of common anorectal conditions, from conservative care to surgery when needed.",
        minor: "Minor procedures to remove cysts and benign skin lesions, usually under local anaesthesia.",
      },
    },
    highlights: {
      eyebrow: "Specialties",
      title: "Choose the *area*, then the procedure.",
      intro: "The areas of surgical care covered by the procedure index — pick one to see its procedures straight away.",
    },
  },

  services: {
    eyebrow: "Services & procedures",
    title: "The procedure *index*.",
    intro: "Select any procedure to see its full details. Whether it suits your case is decided at the consultation.",
    notice: "Indicative list — to be reviewed and confirmed by the doctor",
    filterLabel: "Filter procedures by specialty",
    all: "All",
    discuss: "Discuss this procedure",
    listLabel: "Procedure list",
    gallery: "Photos",
    open: "Details",
    count: "procedures",
    help: {
      title: "Not sure which procedure fits your case?",
      text: "The right option is decided after an examination and a review of your tests. Book a consultation to discuss your symptoms.",
    },
    featured: {
      eyebrow: "Selected procedures",
      title: "*Common* procedures, clearly explained.",
      intro: "Select any procedure to see what it involves, general information about it, and answers to common questions.",
      all: "All procedures",
    },
    modal: {
      overview: "Overview",
      involves: "What the procedure involves",
      facts: "General information",
      factLabels: {
        anaesthesia: "Anaesthesia",
        duration: "Duration",
        stay: "Hospital stay",
        recovery: "Recovery",
      },
      benefits: "Potential benefits",
      faq: "Common questions",
      book: "Book a consultation",
      note: "General education only — what applies to your case is decided at the consultation.",
    },
  },

  why: {
    eyebrow: "Why Dr. El-Samman",
    title: "Care that begins *before* the operating room — and continues after it.",
    intro: "Five principles that guide every step, from the first consultation to the last follow-up.",
    items: [
      {
        title: "Diagnosis before decision",
        text: "No procedure is proposed before a full examination and a review of the necessary tests and imaging.",
      },
      {
        title: "Keyhole, where it fits",
        text: "Minimally invasive surgery is preferred whenever it suits your case — it usually means smaller incisions.",
      },
      {
        title: "Clear, honest explanation",
        text: "You understand your condition, the options and the possible risks in plain language before agreeing to any step.",
      },
      {
        title: "Personal follow-up",
        text: "Clear post-operative instructions and scheduled follow-up visits until you are back to your routine.",
      },
      {
        title: "Privacy & respect",
        text: "Your information and the details of your case are handled in full confidence at every stage.",
      },
    ],
    stats: {
      disciplines: "Surgical disciplines",
      steps: "Clear steps in your care journey",
      years: "Years of experience",
      procedures: "Procedures explained here",
    },
  },

  journey: {
    eyebrow: "Patient journey",
    title: "From the first call to the final *follow-up*.",
    intro: "Clear steps, so you always know where you are and what comes next.",
    cta: "Take the first step",
    steps: [
      { title: "Booking", text: "Send a request through the booking form or contact the clinic to schedule your consultation." },
      { title: "Consultation & diagnosis", text: "A clinical examination, a review of previous tests and imaging, and any further tests needed." },
      { title: "Treatment plan", text: "An explanation of your condition and the options — surgical or not — and a plan agreed with you." },
      { title: "Surgery day", text: "If surgery is needed: clear preparation instructions, pre-operative tests and your arrival time." },
      { title: "Follow-up & recovery", text: "Post-operative follow-up visits and guidance for a gradual return to your activities." },
    ],
  },

  testimonials: {
    eyebrow: "Patient experiences",
    title: "In patients' words, with their *consent*.",
    intro: "Written and video experiences from patients are published here only with their written consent, and without changing what they say.",
    written: "Written",
    video: "Video",
    awaiting: "Awaiting patient consent",
    empty: "No experiences published yet — they will appear here once collected with consent.",
    consent: "Published with consent",
    /** Shown on demo samples only (content/testimonials.ts). */
    sample: { text: "Sample text", video: "Video to be added", author: "Patient's name", note: "The texts and covers here are temporary samples, not real patients. They will be replaced by patients' experiences once written consent is given." },
    play: "Play video",
    about: { eyebrow: "Written experiences", title: "In *patients'* words." },
    services: { eyebrow: "Patient stories", title: "Stories from the *care* journey, on video." },
    videos: { eyebrow: "Video experiences", title: "Patients telling their *stories*." },
  },

  media: {
    eyebrow: "Patient education",
    title: "Understand your condition *before* the visit.",
    intro: "Answers to the most common questions, and plain-language articles published after the doctor's review.",
    faq: "Common questions",
    articles: "Selected articles",
    allFaq: "All questions",
    allArticles: "All articles",
    video: "Video",
    article: "Article",
  },

  videos: {
    featured: "Featured video",
    library: {
      eyebrow: "Video library",
      title: "Videos by *topic*.",
      intro: "Choose a topic to filter the videos.",
    },
    filterLabel: "Filter videos by topic",
    all: "All",
    planned: "In production",
    play: "Play video",
    watch: "Watch",
    related: "Related procedure",
    soon: {
      title: "This video is in production",
      text: "It will be published soon, after the doctor's review. Meanwhile, you can book a consultation to discuss the topic.",
    },
    channelLink: "Open the channel",
    channel: {
      title: "Video channel",
      text: "The channel link will be added here once it is live.",
    },
  },

  articles: {
    featured: "Featured article",
    library: {
      eyebrow: "Article archive",
      title: "Articles by *topic*.",
      intro: "Choose a topic to filter the articles.",
    },
    filterLabel: "Filter articles by topic",
    all: "All",
    planned: "Being written",
    read: "Read the article",
    summary: "Read the summary",
    points: "Key points",
    fullSoon: "The full article will be published after the doctor's review.",
    minutes: "min read",
    by: "By",
    updated: "Published",
    back: "All articles",
    more: "More articles",
    onlyOther: "This article is not available in English yet.",
    standards: {
      eyebrow: "Editorial standards",
      title: "How our articles are *written*.",
      items: [
        { title: "Medical review", text: "The doctor reviews every article before it is published." },
        { title: "Plain language", text: "Medical terms are explained clearly and directly." },
        { title: "Education only", text: "Articles are general education and do not replace a consultation." },
        { title: "Clear dates", text: "Every article shows the date it was published." },
      ],
    },
  },

  faq: {
    eyebrow: "Frequently asked",
    title: "Questions before you *book*.",
    aside: {
      title: "Your question isn't here?",
      text: "Add it to the notes of your booking request and it will be discussed with you at the consultation.",
      cta: "Ask your question",
    },
    items: [
      {
        q: "Can every operation be done laparoscopically?",
        a: "Not always. The most suitable approach is decided after the examination, based on the condition and your general health — sometimes open surgery is the safer option.",
      },
      {
        q: "What should I bring to my first consultation?",
        a: "Any previous tests, imaging or medical reports related to the condition, a list of the medications you currently take, and any known allergies.",
      },
      {
        q: "How long is recovery after surgery?",
        a: "It depends on the procedure and the condition. Your treatment plan will include the expected recovery time and when you can return to work and normal activity.",
      },
      {
        q: "Will I need tests before surgery?",
        a: "Usually, yes. Pre-operative tests are requested according to the procedure, your age and your general health.",
      },
      {
        q: "Can I ask for a second surgical opinion?",
        a: "Yes. You can book a consultation to review a previous diagnosis or treatment plan — please bring the related reports and imaging.",
      },
    ],
    clinic: {
      q: "Where is the clinic and what are the opening hours?",
      pending: "The address and opening hours will be published here once confirmed.",
    },
  },

  contact: {
    eyebrow: "Booking & contact",
    title: "Book your *consultation*.",
    intro: "Fill in your details and a booking message will be prepared for you to send straight to the clinic on WhatsApp.",
    details: {
      phone: "Phone",
      whatsapp: "WhatsApp",
      address: "Address",
      hours: "Opening hours",
      email: "Email",
    },
    emergency: {
      title: "An emergency?",
      text: "Don't wait for a reply to a booking request — go to the nearest emergency department immediately.",
    },
    form: {
      title: "Appointment request",
      name: "Full name",
      namePlaceholder: "Your name",
      phone: "Phone number",
      phonePlaceholder: "+20 1X XXXX XXXX",
      service: "Reason for visit",
      general: "General consultation",
      other: "Something else",
      time: "Preferred time",
      times: { any: "Any time", morning: "Morning", evening: "Evening" },
      notes: "Notes (optional)",
      notesPlaceholder: "Briefly describe your symptoms or ask your question",
      submit: "Prepare booking message",
      privacy: "This website stores nothing. Your message is created on your device and sent through WhatsApp only.",
      /** Used when requests are saved for the clinic. */
      submitSave: "Send booking request",
      privacySave: "Your details are sent securely to the clinic and used only to arrange your appointment.",
      contact: "How should we contact you?",
      contacts: { whatsapp: "WhatsApp", phone: "Phone call" },
      sending: "Sending…",
      saved: "Your request has been received",
      savedText: "The clinic will contact you to confirm the appointment. Your request is not a confirmed appointment yet.",
      whatsappToo: "Also send it on WhatsApp",
      failed: "The request could not be sent. Please try again, or contact the clinic directly.",
      tooMany: "Several requests were sent in a short time. Please try again later.",
      off: "Online booking is paused at the moment. Please contact the clinic directly.",
      errors: {
        name: "Please enter your name.",
        phone: "Please enter a valid phone number.",
      },
      ready: "Your message is ready",
      pendingChannel: "Direct sending through WhatsApp will be enabled as soon as the clinic number is added. You can copy your message now.",
      opened: "WhatsApp opened with your message — finish sending it there.",
      copy: "Copy message",
      copied: "Copied",
      message: {
        intro: "Hello, I would like to book an appointment with Dr. Islam El-Samman.",
        name: "Name",
        phone: "Phone",
        service: "Reason for visit",
        time: "Preferred time",
        notes: "Notes",
      },
    },
  },

  visit: {
    eyebrow: "Visiting the clinic",
    title: "Before you *visit*.",
    location: "Address & hours",
    map: "Map",
    mapPending: "The map will be added once the clinic address is confirmed.",
    openMap: "Open in Maps",
    bring: {
      title: "Bring with you",
      items: [
        "Previous tests and imaging",
        "Medical reports related to the condition",
        "A list of the medications you take",
        "Any known allergies",
      ],
    },
    arrive: {
      title: "On the day",
      text: "Arrive with some time to spare, and write your questions down beforehand so you can discuss them at the consultation.",
    },
  },

  cta: {
    title: "Ready to discuss your *case*?",
    text: "Send a booking request — your condition and the options are discussed at the consultation.",
    primary: "Book a consultation",
    secondary: "Browse procedures",
  },

  footer: {
    tagline: "General & laparoscopic surgery — with precision and reassurance.",
    pages: "Pages",
    contact: "Contact",
    language: "Language",
    rights: "All rights reserved.",
    disclaimer: "Content on this site is for general education and does not replace an examination or medical consultation.",
    wordmark: "El-Samman",
    credits: {
      title: "Image credits",
      note: "Temporary illustrative photos from open-licence sources. They do not show the doctor, the medical team or patients.",
      by: "Photo",
    },
  },

  carePathway: {
    eyebrow: "Where care happens",
    title: "From diagnosis to *recovery*.",
    intro: "Four stops on the surgical journey, each one organised with care.",
  },
};
