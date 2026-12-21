import type { StaticImageData } from "next/image";
import type { Localized } from "./types";

/*
 * ============================================================================
 *  SITE IMAGES — single registry for every photograph on the site.
 * ============================================================================
 *
 *  All images below are TEMPORARY DEMO ASSETS (`demo: true`): freely licensed
 *  stock photos (CC0, public domain or CC BY) chosen to show the layout. None of
 *  them shows Dr. Islam El-Samman, his clinic or his patients.
 *
 *  To replace an image with a real one:
 *    1. Put the new file in assets/images/ (any name, JPG/PNG/WebP).
 *    2. Point the matching import below at it.
 *    3. Update `alt`, set `demo: false` and `credit: null` (or the photographer).
 *  Components only use the keys (e.g. "svc-thyroid"), so no UI code changes.
 *
 *  `position` is the CSS object-position used when an image is cropped
 *  (for example to 9:16 video covers).
 * ============================================================================
 */

import svcLapCholecystectomy from "@/assets/images/demo/svc-lap-cholecystectomy.jpg";
import svcLapHernia from "@/assets/images/demo/svc-lap-hernia.jpg";
import svcAppendectomy from "@/assets/images/demo/svc-appendectomy.jpg";
import svcDiagnosticLaparoscopy from "@/assets/images/demo/svc-diagnostic-laparoscopy.jpg";
import svcOpenHernia from "@/assets/images/demo/svc-open-hernia.jpg";
import svcThyroid from "@/assets/images/demo/svc-thyroid.jpg";
import svcBreast from "@/assets/images/demo/svc-breast.jpg";
import svcAnorectal from "@/assets/images/demo/svc-anorectal.jpg";
import svcPilonidal from "@/assets/images/demo/svc-pilonidal.jpg";
import svcMinorExcisions from "@/assets/images/demo/svc-minor-excisions.jpg";
import areaLaparoscopic from "@/assets/images/demo/area-laparoscopic.jpg";
import areaGeneral from "@/assets/images/demo/area-general.jpg";
import areaAnorectal from "@/assets/images/demo/area-anorectal.jpg";
import areaMinor from "@/assets/images/demo/area-minor.jpg";
import homeHero from "@/assets/images/demo/home-hero.jpg";
import homeWhy from "@/assets/images/demo/home-why.jpg";
import ctaBand from "@/assets/images/demo/cta-band.jpg";
import cardGeneral from "@/assets/images/demo/card-general.jpg";
import doctorPlaceholder from "@/assets/images/demo/doctor-placeholder.jpg";
import heroAbout from "@/assets/images/demo/hero-about.jpg";
import heroServices from "@/assets/images/demo/hero-services.jpg";
import heroVideos from "@/assets/images/demo/hero-videos.jpg";
import heroArticles from "@/assets/images/demo/hero-articles.jpg";
import heroContact from "@/assets/images/demo/hero-contact.jpg";
import placeTheatre from "@/assets/images/demo/place-theatre.jpg";
import placeAnaesthesia from "@/assets/images/demo/place-anaesthesia.jpg";
import placeWard from "@/assets/images/demo/place-ward.jpg";
import placeImaging from "@/assets/images/demo/place-imaging.jpg";
import videoWhatIsLaparoscopy from "@/assets/images/demo/video-what-is-laparoscopy.jpg";
import videoGallbladderStepByStep from "@/assets/images/demo/video-gallbladder-step-by-step.jpg";
import videoHerniaExplained from "@/assets/images/demo/video-hernia-explained.jpg";
import videoFirstConsultation from "@/assets/images/demo/video-first-consultation.jpg";
import videoSurgeryDay from "@/assets/images/demo/video-surgery-day.jpg";
import videoRecoveryAtHome from "@/assets/images/demo/video-recovery-at-home.jpg";
import videoAnaesthesia from "@/assets/images/demo/video-anaesthesia.jpg";
import videoWarningSigns from "@/assets/images/demo/video-warning-signs.jpg";
import articleGallstones from "@/assets/images/demo/article-gallstones.jpg";
import articleInguinalHernia from "@/assets/images/demo/article-inguinal-hernia.jpg";
import articleAppendicitis from "@/assets/images/demo/article-appendicitis.jpg";
import articleThyroidNodules from "@/assets/images/demo/article-thyroid-nodules.jpg";
import articleHaemorrhoidsFissure from "@/assets/images/demo/article-haemorrhoids-fissure.jpg";
import articlePilonidalSinus from "@/assets/images/demo/article-pilonidal-sinus.jpg";
import articlePreSurgeryChecklist from "@/assets/images/demo/article-pre-surgery-checklist.jpg";
import articleWoundCare from "@/assets/images/demo/article-wound-care.jpg";

export type ImageCredit = {
  /** Photographer or institution, as given by the source. */
  creator: string | null;
  license: string;
  /** Page where the original and its licence can be checked. */
  source: string;
};

export type SiteImage = {
  src: StaticImageData;
  alt: Localized;
  /** CSS object-position for crops; defaults to centre. */
  position?: string;
  /**
   * Mirror the photo on Arabic pages when it fills a hero, so its subject stays
   * clear of the text. Only for photos without signs, screens or lettering.
   */
  mirror?: boolean;
  /** Temporary stock image — replace before publication. */
  demo: boolean;
  credit: ImageCredit | null;
};

export const images = {
  "svc-lap-cholecystectomy": {
    src: svcLapCholecystectomy,
    alt: { ar: "فريق جراحي يُجري عملية بالمنظار أمام شاشة الكاميرا", en: "Surgical team performing keyhole surgery while watching the camera monitor" },
    demo: true,
    credit: { creator: "Samuel Bendet, US Air Force", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Laparoscopic_stomach_surgery.jpg" },
  },
  "svc-lap-hernia": {
    src: svcLapHernia,
    alt: { ar: "أدوات المنظار تمر عبر فتحات صغيرة في جدار البطن", en: "Laparoscopic instruments passing through small ports in the abdominal wall" },
    demo: true,
    credit: { creator: "Sharona B. Ross, C. Whalen Clark, Connor A. Morton, Alexander S. Rosemurgy", license: "CC BY", source: "https://commons.wikimedia.org/w/index.php?curid=158310208" },
  },
  "svc-appendectomy": {
    src: svcAppendectomy,
    alt: { ar: "منافذ المنظار الدقيقة مثبتة أثناء جراحة بالمنظار", en: "Close-up of laparoscopic ports during keyhole surgery" },
    demo: true,
    credit: { creator: "Sharona B. Ross, C. Whalen Clark, Connor A. Morton, Alexander S. Rosemurgy", license: "CC BY", source: "https://commons.wikimedia.org/w/index.php?curid=158310345" },
  },
  "svc-diagnostic-laparoscopy": {
    src: svcDiagnosticLaparoscopy,
    alt: { ar: "صينية معقّمة لأدوات المنظار الجراحي", en: "Sterile tray of laparoscopic instruments" },
    position: "50% 40%",
    demo: true,
    credit: { creator: "آرمین", license: "CC0", source: "https://commons.wikimedia.org/w/index.php?curid=29141132" },
  },
  "svc-open-hernia": {
    src: svcOpenHernia,
    alt: { ar: "جراحون في غرفة العمليات تحت إضاءة الجراحة", en: "Surgeons at work under operating-room lights" },
    demo: true,
    credit: { creator: "Official U.S. Navy Page from United States of America Cpl. Karis Mattingly/U.S. Navy", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Laparoscopic_surgery_-_210710-M-TS451-1028_(51313716419).jpg" },
  },
  "svc-thyroid": {
    src: svcThyroid,
    alt: { ar: "فحص بالموجات فوق الصوتية في عيادة حديثة", en: "Ultrasound examination in a modern clinic" },
    demo: true,
    credit: { creator: "Goleisureintl", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Doppler_Ultrasound_and_Vascular_Sonography_Examination_in_Navi_Mumbai,_Maharashtra,_India.jpg" },
  },
  "svc-breast": {
    src: svcBreast,
    alt: { ar: "طبيبة تستمع إلى مريضة أثناء الاستشارة", en: "A doctor listening to a patient during a consultation" },
    position: "40% 50%",
    demo: true,
    credit: { creator: "Centers for Disease Control and Prevention", license: "CC0", source: "https://www.rawpixel.com/image/2288498/free-photo-image-doctor-patient-healthcare" },
  },
  "svc-anorectal": {
    src: svcAnorectal,
    alt: { ar: "استشارة طبية هادئة في مكتب العيادة", en: "A calm medical consultation in a clinic office" },
    demo: true,
    credit: { creator: "Direct Media", license: "CC0", source: "https://stocksnap.io/photo/doctor-patient-49VHFGUKVA" },
  },
  "svc-pilonidal": {
    src: svcPilonidal,
    alt: { ar: "أدوات معقّمة وقفازات مجهّزة لإجراء جراحي صغير", en: "Sterile instruments and gloves laid out for a minor procedure" },
    demo: true,
    credit: { creator: "總統府", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:12.06_%E3%80%8C%E7%B9%81%E6%A6%AE%E5%8D%97%E5%B3%B6_%E6%99%BA%E6%85%A7%E6%B0%B8%E7%BA%8C%E3%80%8D%E7%B8%BD%E7%B5%B1%E8%A6%96%E5%AF%9F%E8%87%BA%E5%B8%9B%E6%B5%B7%E4%B8%8A%E6%95%91%E6%8F%B4%E8%81%AF%E5%90%88%E6%93%8D%E6%BC%94_(54186360059).jpg" },
  },
  "svc-minor-excisions": {
    src: svcMinorExcisions,
    alt: { ar: "صينية أدوات جراحية معقّمة مع شاش طبي", en: "Sterile surgical instrument tray with gauze" },
    demo: true,
    credit: { creator: "آرمین", license: "CC0", source: "https://commons.wikimedia.org/w/index.php?curid=29162743" },
  },
  "area-laparoscopic": {
    src: areaLaparoscopic,
    alt: { ar: "أذرع جراحية حديثة للجراحة طفيفة التوغل", en: "Modern surgical arms for minimally invasive surgery" },
    position: "50% 35%",
    demo: true,
    credit: { creator: "Jason Knauer", license: "CC BY", source: "https://commons.wikimedia.org/w/index.php?curid=73615693" },
  },
  "area-general": {
    src: areaGeneral,
    alt: { ar: "فريق جراحي في غرفة عمليات حديثة", en: "Surgical team in a modern operating theatre" },
    demo: true,
    credit: { creator: "Ethan Fox Surgery", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Hepato-pancreato-biliary_surgery.jpg" },
  },
  "area-anorectal": {
    src: areaAnorectal,
    alt: { ar: "طبيبة تناقش خطة العلاج مع مريض", en: "A doctor discussing a treatment plan with a patient" },
    demo: true,
    credit: { creator: "Direct Media", license: "CC0", source: "https://stocksnap.io/photo/doctor-patient-WY8KTJHDJZ" },
  },
  "area-minor": {
    src: areaMinor,
    alt: { ar: "حقيبة أدوات جراحية دقيقة", en: "A case of fine surgical instruments" },
    demo: true,
    credit: { creator: null, license: "CC BY", source: "https://commons.wikimedia.org/w/index.php?curid=36203873" },
  },
  "home-hero": {
    src: homeHero,
    alt: { ar: "غرفة عمليات تحت أضواء الجراحة", en: "An operating theatre under surgical lights" },
    position: "50% 30%",
    mirror: true,
    demo: true,
    credit: { creator: "U.S. Air Force AFCENT by Airman 1st Class Robert Nichols", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:379th_EMDS_performs_tonsillectomy_(8829485).jpg" },
  },
  "home-why": {
    src: homeWhy,
    alt: { ar: "غرفة عمليات حديثة ومجهّزة", en: "A modern, fully equipped operating room" },
    demo: true,
    credit: { creator: "Staff Sergeant. Stephen Lewald, USA", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:2005021807a_hr.jpg" },
  },
  "cta-band": {
    src: ctaBand,
    alt: { ar: "يدان بقفازات جراحية تمسكان أداة خياطة", en: "Gloved hands holding a suturing instrument" },
    demo: true,
    credit: { creator: "U.S. Air Force AFCENT by Airman 1st Class Robert Nichols", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:379th_EMDS_performs_tonsillectomy_(8829488).jpg" },
  },
  "hero-about": {
    src: heroAbout,
    alt: { ar: "ممر مستشفى حديث ومضيء", en: "A bright, modern hospital corridor" },
    demo: true,
    credit: { creator: "Cybularny", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:2026_Warszawa_Szpital_MSWiA,_2.jpg" },
  },
  "hero-services": {
    src: heroServices,
    alt: { ar: "فريق جراحي يتابع الشاشات داخل غرفة عمليات حديثة", en: "A surgical team watching the monitors in a modern operating theatre" },
    position: "60% 45%",
    demo: true,
    credit: { creator: "Ethan Fox Surgery", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Hepato-pancreato-biliary_surgery.jpg" },
  },
  "hero-videos": {
    src: heroVideos,
    alt: { ar: "فريق جراحي يعمل حول طاولة العمليات", en: "A surgical team working around the operating table" },
    position: "50% 35%",
    mirror: true,
    demo: true,
    credit: { creator: "U.S. Air Force AFCENT by Airman 1st Class Robert Nichols", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:379th_EMDS_performs_tonsillectomy_(8829487).jpg" },
  },
  "hero-articles": {
    src: heroArticles,
    alt: { ar: "سمّاعة طبية في يد طبيبة", en: "A stethoscope held by a doctor" },
    position: "60% 40%",
    mirror: true,
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Close-up_of_a_stethoscope_chest_piece_in_a_womans_hand_with_a_blurry_background.jpg" },
  },
  "hero-contact": {
    src: heroContact,
    alt: { ar: "صالة انتظار هادئة في عيادة", en: "A quiet clinic waiting room" },
    position: "50% 55%",
    demo: true,
    credit: { creator: "Harrison Keely", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:A_waiting_room_at_a_medical_healthcare_clinic,_doctor%27s_office,_hospital.jpg" },
  },
  /* Stand-in for the doctor's portrait: an unidentifiable masked surgeon, always shown with a "temporary" chip. */
  "doctor-placeholder": {
    src: doctorPlaceholder,
    alt: { ar: "صورة توضيحية مؤقتة: جرّاح بالكمامة والعدسات المكبّرة أثناء العمل", en: "Temporary illustration: a masked surgeon with magnifying loupes at work" },
    demo: true,
    credit: { creator: "U.S. Air Force AFCENT by Airman 1st Class Robert Nichols", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:379th_EMDS_performs_tonsillectomy_(8829487).jpg" },
  },
  "card-laparoscopic": {
    src: videoGallbladderStepByStep,
    alt: { ar: "جرّاحان يعملان بتركيز في غرفة العمليات", en: "Two surgeons concentrating in the operating theatre" },
    position: "50% 24%",
    demo: true,
    credit: { creator: "U.S. Navy photo", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:US_Navy_040422-N-9273C-058_Cdr._Joseph_Sherrill,_a_visiting_Neurosurgeon,_and_Lt._Cdr._Hassan_Tetteh,_Ship%27s_Surgeon,_performs_a_hernia_repair_operation_aboard_the_aircraft_carrier_USS_Carl_Vinson_(CVN_70).jpg" },
  },
  "card-general": {
    src: cardGeneral,
    alt: { ar: "فريق جراحي أثناء عملية تحت كشاف غرفة العمليات", en: "A surgical team operating under a theatre light" },
    position: "50% 40%",
    demo: true,
    credit: { creator: "Official U.S. Navy Page from United States of America Cpl. Karis Mattingly/U.S. Navy", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Laparoscopic_surgery_-_210710-M-TS451-1028_(51313716419).jpg" },
  },
  "help-tile": {
    src: placeImaging,
    alt: { ar: "طبيبان يراجعان صورة أشعة", en: "Two doctors reviewing an X-ray" },
    position: "50% 35%",
    demo: true,
    credit: { creator: "M Joko Apriyo Putro", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Doctor_and_patient_looking_at_CT_Scan_of_Lungs.jpg" },
  },
  /* Temporary covers for patient stories: places and hands only, never a face presented as a patient. */
  "story-ward": {
    src: placeWard,
    alt: { ar: "سرير في غرفة إقامة بعد العملية", en: "A bed in a recovery room" },
    position: "32% 50%",
    demo: true,
    credit: { creator: "Fatiens", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Hospital_bed_made_by_schroder.jpg" },
  },
  "story-corridor": {
    src: heroAbout,
    alt: { ar: "ممر مستشفى مضيء", en: "A bright hospital corridor" },
    position: "55% 50%",
    demo: true,
    credit: { creator: "Cybularny", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:2026_Warszawa_Szpital_MSWiA,_2.jpg" },
  },
  "story-hands": {
    src: articleWoundCare,
    alt: { ar: "غسل اليدين قبل العناية بالجرح", en: "Washing hands before wound care" },
    position: "62% 50%",
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Child_washes_hands_under_running_water_in_modern_kitchen_sink.jpg" },
  },
  "story-clinic": {
    src: heroContact,
    alt: { ar: "صالة انتظار في عيادة", en: "A clinic waiting room" },
    position: "40% 50%",
    demo: true,
    credit: { creator: "Harrison Keely", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:A_waiting_room_at_a_medical_healthcare_clinic,_doctor%27s_office,_hospital.jpg" },
  },
  "place-theatre": {
    src: placeTheatre,
    alt: { ar: "غرفة عمليات بأكثر من طاولة جراحية", en: "An operating theatre with several surgical tables" },
    demo: true,
    credit: { creator: null, license: "CC0", source: "https://www.rawpixel.com/image/8759402/photo-image-public-domain-doctor-room" },
  },
  "place-anaesthesia": {
    src: placeAnaesthesia,
    alt: { ar: "شاشات المراقبة وأجهزة التخدير داخل غرفة العمليات", en: "Monitoring screens and anaesthesia equipment in the operating room" },
    demo: true,
    credit: { creator: null, license: "CC0", source: "https://www.rawpixel.com/image/6111537/photo-image-public-domain-medicine-doctor" },
  },
  "place-ward": {
    src: placeWard,
    alt: { ar: "غرفة إقامة حديثة لما بعد العملية", en: "A modern recovery room after surgery" },
    demo: true,
    credit: { creator: "Fatiens", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Hospital_bed_made_by_schroder.jpg" },
  },
  "place-imaging": {
    src: placeImaging,
    alt: { ar: "مراجعة صورة أشعة على الصدر", en: "Reviewing a chest X-ray" },
    demo: true,
    credit: { creator: "M Joko Apriyo Putro", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Doctor_and_patient_looking_at_CT_Scan_of_Lungs.jpg" },
  },
  "visit-clinic": {
    src: placeWard,
    alt: { ar: "غرفة حديثة ومجهّزة لاستقبال المريض", en: "A modern, equipped patient room" },
    demo: true,
    credit: { creator: "Fatiens", license: "CC BY 4.0", source: "https://commons.wikimedia.org/wiki/File:Hospital_bed_made_by_schroder.jpg" },
  },
  "video-what-is-laparoscopy": {
    src: videoWhatIsLaparoscopy,
    alt: { ar: "جرّاحون بالقبعات والكمامات أثناء العملية", en: "Surgeons in caps and masks during an operation" },
    position: "50% 40%",
    demo: true,
    credit: { creator: "Department of Defense. American Forces Information Service. Defense Visual Information Center. 1994", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:LT._CMDR._(Dr.)_Johnny_B._Green,_left,_Dr._Thomas_A._Tallman,_center,_and_Dr._David_R._Racicot,_right,_all_members_of_the_Surgical_Support_Team,_perform_an_appendectomy_on_Boilerman_-_DPLA_-_3391add47470620136fdf81ed1778827.jpeg" },
  },
  "video-gallbladder-step-by-step": {
    src: videoGallbladderStepByStep,
    alt: { ar: "جرّاحان يعملان تحت إضاءة غرفة العمليات", en: "Two surgeons working under the theatre lights" },
    position: "50% 35%",
    demo: true,
    credit: { creator: "U.S. Navy photo", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:US_Navy_040422-N-9273C-058_Cdr._Joseph_Sherrill,_a_visiting_Neurosurgeon,_and_Lt._Cdr._Hassan_Tetteh,_Ship%27s_Surgeon,_performs_a_hernia_repair_operation_aboard_the_aircraft_carrier_USS_Carl_Vinson_(CVN_70).jpg" },
  },
  "video-hernia-explained": {
    src: videoHerniaExplained,
    alt: { ar: "فريق جراحي حول طاولة العمليات", en: "A surgical team around the operating table" },
    position: "45% 50%",
    demo: true,
    credit: { creator: "Lt. Michelle French, U.S. Navy", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Defense.gov_News_Photo_060813-N-5781M-001.jpg" },
  },
  "video-first-consultation": {
    src: videoFirstConsultation,
    alt: { ar: "قياس ضغط الدم خلال الكشف", en: "Blood-pressure check during a consultation" },
    position: "50% 45%",
    demo: true,
    credit: { creator: "SELF Magazine", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Doctor_taking_a_young_woman%27s_blood_pressure_(48546127592).jpg" },
  },
  "video-surgery-day": {
    src: videoSurgeryDay,
    alt: { ar: "جرّاحة بالقناع والقبعة الجراحية تستعد للعملية", en: "A surgeon in cap and mask getting ready for an operation" },
    position: "45% 50%",
    demo: true,
    credit: { creator: "The African Union Mission in Somalia", license: "CC0", source: "https://www.rawpixel.com/image/3373065/free-photo-image-africa-african-black" },
  },
  "video-recovery-at-home": {
    src: videoRecoveryAtHome,
    alt: { ar: "طبيبة تطمئن على مريض مسن بعد العملية", en: "A doctor checking on an elderly patient after surgery" },
    position: "45% 50%",
    demo: true,
    credit: { creator: "Direct Media", license: "CC0", source: "https://stocksnap.io/photo/senior-doctor-TMNVHGYBTL" },
  },
  "video-anaesthesia": {
    src: videoAnaesthesia,
    alt: { ar: "جهاز التخدير ومراقبة المريض", en: "Anaesthesia machine and patient monitoring" },
    position: "50% 40%",
    demo: true,
    credit: { creator: "Kitmondo Marketplace", license: "CC BY", source: "https://commons.wikimedia.org/w/index.php?curid=50226382" },
  },
  "video-warning-signs": {
    src: videoWarningSigns,
    alt: { ar: "سمّاعة طبية جاهزة للفحص", en: "A stethoscope ready for examination" },
    position: "50% 55%",
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Hand_holding_a_stethoscope_while_looking_outside_at_raindrops_on_a_window_in_a_quiet_and_contemplative_setting.jpg" },
  },
  "article-gallstones": {
    src: articleGallstones,
    alt: { ar: "فحص البطن بالسمّاعة الطبية", en: "Examining the abdomen with a stethoscope" },
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Health_checkup_in_a_cozy_room_with_a_stethoscope_and_a_patient_revealing_their_back_undefined.jpg" },
  },
  "article-inguinal-hernia": {
    src: articleInguinalHernia,
    alt: { ar: "طبيبة تقيس ضغط الدم لمريض", en: "A doctor measuring a patient's blood pressure" },
    demo: true,
    credit: { creator: "Linda Bartlett (Photographer)", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Nurse_checks_blood_pressure.jpg" },
  },
  "article-appendicitis": {
    src: articleAppendicitis,
    alt: { ar: "طبيب يشرح التشخيص لمريضة", en: "A doctor explaining a diagnosis to a patient" },
    position: "40% 40%",
    demo: true,
    credit: { creator: "Direct Media", license: "CC0", source: "https://stocksnap.io/photo/doctor-patient-N9YCBA2UBU" },
  },
  "article-thyroid-nodules": {
    src: articleThyroidNodules,
    alt: { ar: "جهاز الموجات فوق الصوتية في غرفة الفحص", en: "An ultrasound machine in an examination room" },
    position: "50% 35%",
    demo: true,
    credit: { creator: null, license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Ultrasonograf_z_g%C5%82owic%C4%85_waginaln%C4%85.png" },
  },
  "article-haemorrhoids-fissure": {
    src: articleHaemorrhoidsFissure,
    alt: { ar: "طبيبة في مكتب العيادة", en: "A doctor at her clinic desk" },
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Female_doctor_working_at_a_desk_in_a_medical_office.jpg" },
  },
  "article-pilonidal-sinus": {
    src: articlePilonidalSinus,
    alt: { ar: "مستلزمات الغيار والعناية بالجروح", en: "Dressing and wound-care supplies" },
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:A_drawer_full_of_medical_equipment_in_the_office.jpg" },
  },
  "article-pre-surgery-checklist": {
    src: articlePreSurgeryChecklist,
    alt: { ar: "فحوصات معملية قبل العملية", en: "Laboratory tests before surgery" },
    position: "50% 40%",
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Close-up_of_a_nurse_holding_a_microscope.jpg" },
  },
  "article-wound-care": {
    src: articleWoundCare,
    alt: { ar: "غسل اليدين جيداً قبل العناية بالجرح", en: "Washing hands before caring for a wound" },
    demo: true,
    credit: { creator: "Shixart1985", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Child_washes_hands_under_running_water_in_modern_kitchen_sink.jpg" },
  },
} satisfies Record<string, SiteImage>;

export type ImageKey = keyof typeof images;

/** Images still marked as temporary demo assets. */
export const demoImageKeys = (Object.keys(images) as ImageKey[]).filter((key) => images[key].demo);
