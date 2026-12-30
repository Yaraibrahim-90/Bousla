const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** 12 -> "١٢" */
export function ar(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)]);
}

export type CountForms = { one: string; two: string; few: string; many: string };

/**
 * Arabic number agreement: 1 singular, 2 dual, 3-10 plural, 11+ and 0 singular.
 * «١ يوم» «يومين» «٣ أيام» «٢٢ يوم».
 */
export function nounFor(n: number, forms: CountForms): string {
  const abs = Math.abs(Math.round(n));
  if (abs === 1) return forms.one;
  if (abs === 2) return forms.two;
  if (abs >= 3 && abs <= 10) return forms.few;
  return forms.many;
}

export function countAr(n: number, forms: CountForms): string {
  if (Math.abs(Math.round(n)) === 2) return forms.two;
  return `${ar(n)} ${nounFor(n, forms)}`;
}

/** the nouns the app counts, so the agreement lives in one place */
export const nouns = {
  day: { one: "يوم", two: "يومين", few: "أيام", many: "يوم" },
  hour: { one: "ساعة", two: "ساعتين", few: "ساعات", many: "ساعة" },
  minute: { one: "دقيقة", two: "دقيقتين", few: "دقايق", many: "دقيقة" },
  part: { one: "جزء", two: "جزءين", few: "أجزاء", many: "جزء" },
  lesson: { one: "درس", two: "درسين", few: "دروس", many: "درس" },
  stage: { one: "مرحلة", two: "مرحلتين", few: "مراحل", many: "مرحلة" },
  field: { one: "مجال", two: "مجالين", few: "مجالات", many: "مجال" },
  source: { one: "مصدر", two: "مصدرين", few: "مصادر", many: "مصدر" },
  week: { one: "أسبوع", two: "أسبوعين", few: "أسابيع", many: "أسبوع" },
  track: { one: "مسار", two: "مسارين", few: "مسارات", many: "مسار" },
  student: { one: "طالب", two: "طالبين", few: "طلبة", many: "طالب" },
} satisfies Record<string, CountForms>;

/** 270 -> "٤ ساعات و٣٠ دقيقة" */
export function minutesLabel(total: number | null | undefined): string {
  const m = Math.max(0, Math.round(total ?? 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  const parts: string[] = [];
  if (h > 0) parts.push(countAr(h, nouns.hour));
  if (rest > 0 || h === 0) parts.push(countAr(rest, nouns.minute));
  return parts.join(" و");
}


const TIME_RANGE = /^\s*من\s*[0-9٠-٩]+:[0-9٠-٩]{2}\s*إلى\s*[0-9٠-٩]+:[0-9٠-٩]{2}\s*$/;

/** a part's real title, or «الجزء ١٢» when the row only carries a time range */
export function partLabel(ord: number, title: string | null | undefined): string {
  const text = (title ?? "").trim();
  if (!text || TIME_RANGE.test(text)) return `الجزء ${ar(ord)}`;
  return text;
}

/** compact meta: 266 -> "٤ س ٢٦ د" */
export function shortMinutes(total: number | null | undefined): string {
  const m = Math.max(0, Math.round(total ?? 0));
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${ar(rest)} د`;
  if (rest === 0) return `${ar(h)} س`;
  return `${ar(h)} س ${ar(rest)} د`;
}

export const SOURCE_TYPE_LABEL: Record<string, string> = {
  video_playlist: "فيديو",
  course: "كورس",
  book: "كتاب",
  article: "مقال",
  exercise: "تمارين",
  site: "موقع",
};

export const LANG_LABEL: Record<string, string> = { ar: "عربي", en: "إنجليزي" };

export const STAGE_STATUS_LABEL: Record<string, string> = {
  locked: "مقفولة",
  open: "مفتوحة",
  in_progress: "شغّالة",
  done: "خلصت",
};

export const PROJECT_STATUS_LABEL: Record<string, string> = {
  pending: "مستني المراجعة",
  approved: "مقبول",
  rejected: "محتاج تعديل",
};

const WEEKDAYS = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];
const MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

export function weekdayName(date: Date): string {
  return WEEKDAYS[date.getDay()];
}

/** "الأحد ٢٧ ديسمبر" */
export function dateLabel(value: string | Date | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value.length <= 10 ? `${value}T00:00:00` : value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return `${weekdayName(d)} ${ar(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

export function shortDateLabel(value: string | Date | null | undefined): string {
  if (!value) return "";
  const d = typeof value === "string" ? new Date(value.length <= 10 ? `${value}T00:00:00` : value) : value;
  if (Number.isNaN(d.getTime())) return "";
  return `${ar(d.getDate())} ${MONTHS[d.getMonth()]}`;
}

export function isoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(d: Date, n: number): Date {
  const copy = new Date(d.getTime());
  copy.setDate(copy.getDate() + n);
  return copy;
}

/** first letter of each weekday, Saturday first */
export const WEEK_LETTERS = ["س", "ح", "ن", "ت", "ر", "خ", "ج"];
/** JS getDay() order Saturday-first */
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

/** her rule: no rest days — every day of the week is a study day */
export function studyDaysFor(_daysPerWeek?: number): number[] {
  return [0, 1, 2, 3, 4, 5, 6];
}
