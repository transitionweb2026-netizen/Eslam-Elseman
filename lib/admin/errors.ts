import type { Localized } from "@/content/types";

/** Every problem an action can report, in words an editor understands. */
export const errors = {
  not_authorized: { ar: "انتهت الجلسة أو لا تملك صلاحية. سجّل الدخول مرة أخرى.", en: "Your session ended or you have no permission. Sign in again." },
  invalid: { ar: "راجع الحقول المحددة بالأحمر.", en: "Check the fields marked in red." },
  conflict: {
    ar: "تم تعديل هذا العنصر من مكان آخر بعد أن فتحته. أعد تحميل الصفحة لترى آخر نسخة.",
    en: "This item was changed elsewhere after you opened it. Reload to see the latest version.",
  },
  not_found: { ar: "العنصر غير موجود. ربما حُذف.", en: "This item no longer exists." },
  duplicate: { ar: "هذه القيمة مستخدمة في عنصر آخر.", en: "Another item already uses this value." },
  in_use: { ar: "لا يمكن الحذف لأن عناصر أخرى مرتبطة به. انقلها أولاً.", en: "Other items depend on this one. Move them first." },
  incomplete: { ar: "لا يمكن النشر قبل ملء الحقول المطلوبة باللغتين:", en: "Fill in the required fields in both languages before publishing:" },
  parent_unpublished: { ar: "انشر التصنيف أو التخصص المرتبط أولاً، وإلا لن يظهر العنصر.", en: "Publish its category or specialty first, otherwise it will not be shown." },
  testimonial_not_approved: {
    ar: "لا يمكن نشر التجربة قبل تسجيل موافقة المريض وتاريخها، وإزالة علامة «تجريبي».",
    en: "Record the patient’s approval and its date, and remove the demo mark, before publishing.",
  },
  cannot_unpublish: { ar: "هذا العنصر أساسي ولا يمكن إلغاء نشره.", en: "This item is essential and cannot be unpublished." },
  section_fixed: { ar: "الهيرو ثابت في أول الصفحة ولا يمكن حذفه أو إخفاؤه أو نقله.", en: "The hero stays first and cannot be removed, hidden or moved." },
  section_not_allowed: { ar: "لا يمكن إضافة هذا السكشن لهذه الصفحة.", en: "This section cannot be added to this page." },
  media_in_use: { ar: "الملف مستخدم في الموقع. راجع الأماكن وأكد الحذف.", en: "This file is in use. Review where, then confirm." },
  media_not_found: { ar: "الملف غير موجود.", en: "The file does not exist." },
  media_kind_mismatch: { ar: "البديل يجب أن يكون من نفس النوع (صورة بصورة، فيديو بفيديو).", en: "Replace an image with an image, and a video with a video." },
  media_type: { ar: "نوع الملف غير مسموح.", en: "This file type is not allowed." },
  media_size: { ar: "حجم الملف أكبر من المسموح.", en: "The file is larger than allowed." },
  upload_failed: { ar: "فشل الرفع. راجع الاتصال وحاول مرة أخرى.", en: "The upload failed. Check the connection and try again." },
  revision_not_found: { ar: "هذه النسخة غير متاحة للاسترجاع.", en: "This version cannot be restored." },
  restore_missing_reference: { ar: "لا يمكن الاسترجاع: عنصر مرتبط بها تم حذفه.", en: "Cannot restore: an item it depends on was deleted." },
  restore_duplicate: { ar: "لا يمكن الاسترجاع: عنصر آخر يستخدم نفس الرابط.", en: "Cannot restore: another item uses the same address." },
  wrong_password: { ar: "كلمة المرور الحالية غير صحيحة.", en: "The current password is wrong." },
  weak_password: { ar: "كلمة المرور الجديدة ضعيفة. استخدم 12 حرفاً على الأقل.", en: "The new password is too weak. Use at least 12 characters." },
  failed: { ar: "لم يتم الحفظ. حاول مرة أخرى.", en: "That did not work. Try again." },
} as const satisfies Record<string, Localized>;

export type ErrorCode = keyof typeof errors;
export const isErrorCode = (value: string): value is ErrorCode => Object.hasOwn(errors, value);

/** Problems of a single field. */
export const fieldErrors = {
  required: { ar: "هذا الحقل مطلوب.", en: "This field is required." },
  too_long: { ar: "النص أطول من المسموح.", en: "This text is too long." },
  too_many: { ar: "العدد أكبر من المسموح.", en: "Too many entries." },
  slug: { ar: "حروف إنجليزية صغيرة وأرقام وشرطات فقط.", en: "Only lowercase letters, numbers and dashes." },
  slug_ar: { ar: "حروف وأرقام وشرطات فقط، بدون مسافات أو علامات.", en: "Only letters, numbers and dashes, without spaces." },
  email: { ar: "بريد إلكتروني غير صحيح.", en: "Not a valid email address." },
  phone: { ar: "رقم تليفون غير صحيح.", en: "Not a valid phone number." },
  whatsapp: { ar: "الرقم الدولي بدون + أو أصفار في البداية، مثل 201001234567.", en: "International number without + or leading zeros, e.g. 201001234567." },
  url: { ar: "اكتب رابطاً كاملاً يبدأ بـ https://", en: "Enter a full address starting with https://" },
  video_url: { ar: "الرابط ليس لفيديو YouTube صحيح.", en: "This is not a valid YouTube video address." },
  link: { ar: "الوجهة غير صحيحة.", en: "Not a valid destination." },
  duration: { ar: "اكتب المدة مثل 2:45.", en: "Write the duration like 2:45." },
  number: { ar: "رقم خارج المدى المسموح.", en: "This number is out of range." },
  date: { ar: "تاريخ غير صحيح.", en: "Not a valid date." },
  color: { ar: "اكتب اللون مثل #d09a15.", en: "Write the colour like #d09a15." },
  contrast: { ar: "التباين ضعيف: النصوص فوق هذا اللون لن تُقرأ بسهولة. اختر درجة أفتح.", en: "Too little contrast: text would be hard to read. Choose a lighter tone." },
  approval_date: { ar: "سجّل تاريخ موافقة المريض.", en: "Enter the date of the patient’s approval." },
  english_default: { ar: "لا يمكن إيقاف الإنجليزية وهي لغة الصفحة الأولى.", en: "English cannot be off while it is the first page’s language." },
  duplicate: { ar: "مستخدم في عنصر آخر.", en: "Already used by another item." },
  invalid: { ar: "قيمة غير صحيحة.", en: "Not a valid value." },
} as const satisfies Record<string, Localized>;
export type FieldErrorCode = keyof typeof fieldErrors;
