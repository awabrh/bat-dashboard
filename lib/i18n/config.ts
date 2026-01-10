export const locales = ["en", "ar"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const localeCookie = "bat-locale";

export const localeConfig = {
  en: {
    label: "English",
    dir: "ltr",
    locale: "en-GB",
  },
  ar: {
    label: "العربية",
    dir: "rtl",
    locale: "ar-SA",
  },
} as const;

export const isLocale = (value?: string | null): value is Locale =>
  Boolean(value) && locales.includes(value as Locale);

export const getLocaleConfig = (locale: Locale) => localeConfig[locale];
