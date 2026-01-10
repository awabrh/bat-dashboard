export function formatNumber(value?: number | null, locale = "en-GB") {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat(locale).format(value);
}

export function formatCurrency(
  value?: number | null,
  currency = "SAR",
  locale = "en-GB",
) {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatList(
  items: string[],
  locale = "en-GB",
  options: Intl.ListFormatOptions = { style: "short", type: "conjunction" },
) {
  if (items.length === 0) return "";
  if (typeof Intl.ListFormat === "undefined") return items.join(", ");
  return new Intl.ListFormat(locale, options).format(items);
}
