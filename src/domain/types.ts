import type { Option } from './result';

export type Brand<T, B extends string> = T & { readonly __brand: B };

export type ManagementCode = Brand<string, 'ManagementCode'>;

export type ItemCategory = 'outerwear' | 'tops' | 'bottoms' | 'footwear' | 'accessories';

export type ItemStatus =
  | { readonly kind: 'owned' }
  | { readonly kind: 'ordered' }
  | { readonly kind: 'considering' }
  | { readonly kind: 'candidate' };

export type SpareButtons =
  | { readonly kind: 'included'; readonly count: number }
  | { readonly kind: 'not-included' }
  | { readonly kind: 'unknown' };

export type Currency = 'USD' | 'JPY' | 'EUR' | 'GBP' | 'KRW';

export type Price = { readonly amount: number; readonly currency: Currency };

export type Item = {
  readonly code: ManagementCode;
  readonly brand: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly color: string;
  readonly size: string;
  readonly serial: Option<string>;
  readonly status: ItemStatus;
  readonly price: Option<Price>;
  readonly spareButtons: SpareButtons;
  readonly notes: Option<string>;
  readonly productUrl: Option<string>;
  readonly imagePath: Option<string>;
};

export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export const WEEKDAYS: readonly Weekday[] = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
];

export type Season = 'winter' | 'spring' | 'summer' | 'autumn';

/** Calendar order used for grouping; only seasons present in the data are shown. */
export const SEASONS: readonly Season[] = ['winter', 'spring', 'summer', 'autumn'];

/**
 * Free-form outfit purpose label defined by the register owner
 * (for example `standard`, `live`, `hiking`). Deliberately not an
 * enum: purposes are data, are settable on any weekday, and are
 * never localized (ADR 0024).
 */
export type Purpose = Brand<string, 'Purpose'>;

export type Outfit = {
  readonly season: Season;
  readonly weekday: Weekday;
  readonly purpose: Purpose;
  readonly itemCodes: readonly ManagementCode[];
  readonly note: Option<string>;
};

export type WardrobeData = {
  readonly items: readonly Item[];
  readonly outfits: readonly Outfit[];
};
