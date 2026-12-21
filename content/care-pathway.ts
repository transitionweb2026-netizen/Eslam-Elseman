import type { ImageKey } from "./images";
import type { Localized } from "./types";

/**
 * "Where care happens" gallery on the About page.
 *
 * DEMO CONTENT — generic stages of surgical care illustrated with temporary
 * stock photos of places and equipment. The photos do not show the doctor,
 * his team or a specific hospital. Replace the images (content/images.ts)
 * with the clinic's own photos and review the captions before publication.
 */
export type CareStage = {
  id: string;
  image: ImageKey;
  title: Localized;
  text: Localized;
};

export const careStagesDemo = true;

export const careStages: CareStage[] = [
  {
    id: "imaging",
    image: "place-imaging",
    title: { ar: "التشخيص", en: "Diagnosis" },
    text: {
      ar: "مراجعة التحاليل والأشعة معاً، حتى تكون الصورة واضحة قبل أي قرار.",
      en: "Tests and imaging reviewed together, so the picture is clear before any decision.",
    },
  },
  {
    id: "anaesthesia",
    image: "place-anaesthesia",
    title: { ar: "التحضير", en: "Preparation" },
    text: {
      ar: "تقييم ما قبل العملية والتخدير، مع تعليمات مكتوبة للصيام والأدوية.",
      en: "Pre-operative and anaesthesia assessment, with written fasting and medication instructions.",
    },
  },
  {
    id: "theatre",
    image: "place-theatre",
    title: { ar: "غرفة العمليات", en: "The operating room" },
    text: {
      ar: "بيئة معقّمة وأجهزة مراقبة وفريق متكامل حول المريض.",
      en: "A sterile setting, continuous monitoring and a full team around the patient.",
    },
  },
  {
    id: "ward",
    image: "place-ward",
    title: { ar: "التعافي", en: "Recovery" },
    text: {
      ar: "متابعة بعد العملية وتعليمات واضحة للعودة إلى البيت.",
      en: "Post-operative monitoring and clear instructions for going home.",
    },
  },
];
