import { cookies, headers } from "next/headers";
import {
  defaultLocale,
  getLocaleConfig,
  isLocale,
  localeCookie,
} from "./config";
import type { Locale } from "./config";
import type { Dictionary } from "./types";
import { en } from "./dictionaries/en";
import { ar } from "./dictionaries/ar";
import { createTranslator } from "./translate";

const dictionaries: Record<Locale, Dictionary> = { en, ar };

const parseAcceptLanguage = (value: string | null): Locale | null => {
  if (!value) return null;
  const languages = value
    .split(",")
    .map((entry) => entry.split(";")[0]?.trim().toLowerCase())
    .filter(Boolean);

  for (const language of languages) {
    if (language.startsWith("ar")) return "ar";
    if (language.startsWith("en")) return "en";
  }

  return null;
};

export const getLocale = async (): Promise<Locale> => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(localeCookie)?.value;
  if (isLocale(cookieLocale)) return cookieLocale;

  const headerStore = await headers();
  const headerLocale = parseAcceptLanguage(headerStore.get("accept-language"));
  return headerLocale ?? defaultLocale;
};

export const getDictionary = (locale: Locale): Dictionary => dictionaries[locale];

export { getLocaleConfig };

export const getI18n = async () => {
  const locale = await getLocale();
  const dictionary = getDictionary(locale);
  const config = getLocaleConfig(locale);

  return {
    locale,
    dictionary,
    t: createTranslator(dictionary),
    dir: config.dir,
    intlLocale: config.locale,
  };
};
