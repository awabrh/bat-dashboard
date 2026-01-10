import type { en } from "./dictionaries/en";

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends Record<string, unknown>
      ? DeepStringify<T[K]>
      : string;
};

export type Dictionary = DeepStringify<typeof en>;
