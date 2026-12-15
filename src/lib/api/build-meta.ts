import type {
  ItemCategory,
  ItemStatus,
  Season,
  WardrobeData,
  Weekday,
} from '../../domain/types';
import { SEASONS, WEEKDAYS } from '../../domain/types';

/**
 * Static JSON API (ADR 0033). The API is build-time generated JSON
 * under /api/v1/, designed to be read raw by an LLM: every document
 * is self-describing, and `meta` explains the data model inline.
 */
export const API_VERSION = '1';

/** The small header carried by the split items/outfits documents. */
export type ApiDocumentMeta = {
  readonly apiVersion: typeof API_VERSION;
  readonly generatedAt: string;
  readonly count: number;
};

export type ApiMeta = {
  readonly apiVersion: typeof API_VERSION;
  readonly generatedAt: string;
  readonly description: string;
  readonly counts: {
    readonly items: number;
    readonly outfits: number;
  };
  readonly vocabularies: {
    readonly categories: readonly ItemCategory[];
    readonly statuses: readonly ItemStatus['kind'][];
    readonly seasons: readonly Season[];
    readonly weekdays: readonly Weekday[];
    readonly purposes: readonly string[];
  };
  readonly fields: {
    readonly item: Readonly<Record<string, string>>;
    readonly outfit: Readonly<Record<string, string>>;
  };
  readonly notes: readonly string[];
};

const CATEGORIES: readonly ItemCategory[] = [
  'outerwear',
  'tops',
  'bottoms',
  'footwear',
  'accessories',
];

const STATUSES: readonly ItemStatus['kind'][] = ['owned', 'ordered', 'considering', 'candidate'];

const DESCRIPTION =
  "This document describes one person's wardrobe register: the clothing and " +
  'accessory items they own or are considering, and the outfits they wear, ' +
  'grouped by season, weekday, and purpose. Each outfit lists the management ' +
  'codes of its items and a resolved summary of each item, so it can be read ' +
  'without cross-referencing the item list. An advisor should treat items ' +
  "with status 'owned' as available to wear, 'ordered' as arriving soon, and " +
  "'considering' or 'candidate' as not yet owned. When suggesting outfits or " +
  'purchases, prefer combinations of owned items, respect the season and ' +
  "purpose of each registered outfit, and use the notes fields for the owner's " +
  'own context. The same data is also published split into items.json and ' +
  'outfits.json; meta.json carries this description on its own.';

const ITEM_FIELDS: Readonly<Record<string, string>> = {
  code: 'Unique 8-character management code identifying the item; outfits reference items by this code.',
  brand: 'Brand or maker name.',
  name: 'Item name as registered by the owner.',
  category: 'One of: outerwear, tops, bottoms, footwear, accessories.',
  color: 'Color as registered by the owner (free text).',
  size: 'Size as registered by the owner (free text).',
  serial:
    "Distinguishes multiple copies of the same product (for example '1' and '2'); null when the item is not tracked as an individual copy.",
  status:
    'Ownership status: owned (in the wardrobe), ordered (bought, not yet delivered), considering, or candidate (the last two are not owned).',
  price: 'Purchase price as {amount, currency}; null when no price is registered.',
  spareButtons: "Whether spare buttons came with the item: 'included', 'not-included', or 'unknown'.",
  spareButtonCount: "Number of spare buttons when spareButtons is 'included'; otherwise null.",
  notes: "Owner's free-text note about the item; null when empty.",
  productUrl: 'Product page URL; null when not registered.',
  imagePath: "Site-relative path of the item's photo; null when no photo is registered.",
};

const OUTFIT_FIELDS: Readonly<Record<string, string>> = {
  season: 'Season the outfit is for: winter, spring, summer, or autumn.',
  weekday: 'Weekday the outfit is worn: monday through sunday.',
  purpose:
    "Free-form purpose label set by the owner (for example 'standard', 'live', 'hiking').",
  note: "Owner's free-text note about the outfit; null when empty.",
  itemCodes: 'Management codes of the items in the outfit, in wearing order.',
  items:
    'Resolved summaries of the itemCodes entries ({code, brand, name, category, color, size}), so the outfit can be read without looking the codes up in the item list.',
};

const NOTES: readonly string[] = [
  'Prices include a currency code; amounts are in that currency.',
  'itemCodes in outfits reference items by their code.',
  'Outfits are ordered by season (winter, spring, summer, autumn), then by weekday (Monday first), then by purpose in the order first registered.',
  'A null value means the register has no value for that field; it is not an error.',
  "Only items with status 'owned' are available to wear today.",
];

const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export const buildMeta = (data: WardrobeData, generatedAt: string): ApiMeta => ({
  apiVersion: API_VERSION,
  generatedAt,
  description: DESCRIPTION,
  counts: { items: data.items.length, outfits: data.outfits.length },
  vocabularies: {
    categories: CATEGORIES,
    statuses: STATUSES,
    seasons: SEASONS,
    weekdays: WEEKDAYS,
    purposes: [...new Set(data.outfits.map((outfit) => outfit.purpose))].toSorted(compareText),
  },
  fields: { item: ITEM_FIELDS, outfit: OUTFIT_FIELDS },
  notes: NOTES,
});
