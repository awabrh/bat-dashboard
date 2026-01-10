const pad = (value: number) => String(value).padStart(2, "0");

export function getRiyadhDateInfo(baseDate = new Date()) {
  const riyadh = new Date(
    baseDate.toLocaleString("en-US", { timeZone: "Asia/Riyadh" }),
  );
  const year = riyadh.getFullYear();
  const month = riyadh.getMonth();
  const day = riyadh.getDate();
  const weekday = riyadh.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  return {
    date: riyadh,
    year,
    month,
    day,
    weekday,
    daysInMonth,
    todayIso: `${year}-${pad(month + 1)}-${pad(day)}`,
    monthStartIso: `${year}-${pad(month + 1)}-01`,
  };
}

export function formatDateShort(value: string, locale = "en-GB") {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateLong(value: Date, locale = "en-GB") {
  return new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(value);
}

export function formatWeekday(
  dayIndex: number,
  locale = "en-GB",
  length: "short" | "long" = "short",
) {
  if (!Number.isInteger(dayIndex) || dayIndex < 0 || dayIndex > 6) return "";
  const baseDate = new Date(Date.UTC(2023, 0, 1 + dayIndex));
  return new Intl.DateTimeFormat(locale, { weekday: length }).format(baseDate);
}
