import type { en } from './locales/en';

type WidenStrings<T> = {
  readonly [K in keyof T]: T[K] extends string ? string : WidenStrings<T[K]>;
};

/** The English dictionary is the source key set; all locales share this shape. */
export type Messages = WidenStrings<typeof en>;
