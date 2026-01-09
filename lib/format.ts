export function formatNumber(value?: number | null, locale = "en-US") {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat(locale).format(value);
}

export function formatCurrency(
  value?: number | null,
  currency = "SAR",
  locale = "en-US",
) {
  if (value === null || value === undefined) return "--";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(value);
}
