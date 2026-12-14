import type { ItemCategory } from '../domain/types';

/**
 * Type registry (ADR 0025): maps the 2-letter type segment of a
 * management code to the category that segment implies.
 *
 * The code grammar itself accepts any letters (brand and type alike);
 * this registry is the only place that knows what a type segment
 * means. The five coarse types mirror the category enum one-to-one;
 * the fine-grained types (SH, KN, PT, ...) let a register keep the
 * distinctions written on its physical labels while still grouping
 * items under the fixed categories.
 *
 * Adding a type is adding one entry here. Type letters absent from
 * this registry are not an error: the item's `category` column is
 * authoritative for them. A registered type whose implied category
 * disagrees with the `category` column fails the build, because one
 * of the two is a typo.
 */
export const CODE_TYPE_CATEGORIES: Readonly<Record<string, ItemCategory>> = {
  OT: 'outerwear',
  TP: 'tops',
  BT: 'bottoms',
  FT: 'footwear',
  AC: 'accessories',
  SH: 'tops',
  PO: 'tops',
  KN: 'tops',
  CD: 'tops',
  TS: 'tops',
  PT: 'bottoms',
  CP: 'accessories',
};

/** The category a type segment is registered under, if it is registered. */
export const registeredCategoryFor = (typeLetters: string): ItemCategory | undefined =>
  CODE_TYPE_CATEGORIES[typeLetters];
