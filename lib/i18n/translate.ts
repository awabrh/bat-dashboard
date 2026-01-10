import type { Dictionary } from "./types";

type NestedKeyOf<T> = T extends Record<string, unknown>
  ? {
      [K in keyof T & string]: T[K] extends string
        ? `${K}`
        : T[K] extends Record<string, unknown>
          ? `${K}` | `${K}.${NestedKeyOf<T[K]>}`
          : `${K}`;
    }[keyof T & string]
  : never;

export type TranslationKey = NestedKeyOf<Dictionary>;

export type Translator = (
  key: TranslationKey,
  params?: Record<string, string | number>,
) => string;

const getValue = (dictionary: Dictionary, key: string) => {
  return key.split(".").reduce<unknown>((acc, part) => {
    if (acc && typeof acc === "object" && part in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[part];
    }
    return null;
  }, dictionary);
};

const formatMessage = (
  message: string,
  params?: Record<string, string | number>,
) => {
  if (!params) return message;
  return message.replace(/\{(\w+)\}/g, (_, key) => {
    const value = params[key];
    return value === undefined || value === null ? "" : String(value);
  });
};

export const createTranslator = (dictionary: Dictionary): Translator => {
  return (key, params) => {
    const value = getValue(dictionary, key);
    if (typeof value !== "string") return String(key);
    return formatMessage(value, params);
  };
};
