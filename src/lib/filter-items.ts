import { searchItems } from '../domain/wardrobe';
import type { Item, ItemCategory, ItemStatus } from '../domain/types';

export type CategoryFilter = ItemCategory | 'all';

export type ItemStatusKind = ItemStatus['kind'];

export type StatusFilter = ItemStatusKind | 'all';

export type ItemFilter = {
  readonly query: string;
  readonly category: CategoryFilter;
  readonly status: StatusFilter;
};

/** The fixed category list, in display order (ADR 0025). */
export const ITEM_CATEGORIES: readonly ItemCategory[] = [
  'outerwear',
  'tops',
  'bottoms',
  'footwear',
  'accessories',
];

/** The fixed status list, in display order. */
export const ITEM_STATUSES: readonly ItemStatusKind[] = [
  'owned',
  'ordered',
  'considering',
  'candidate',
];

/**
 * Applies the items-page filter: a free-text query matched against
 * code, brand, and name (see `searchItems`), narrowed by category
 * and status. `'all'` disables a dimension.
 */
export const filterItems = (items: readonly Item[], filter: ItemFilter): readonly Item[] =>
  searchItems(items, filter.query)
    .filter((item) => filter.category === 'all' || item.category === filter.category)
    .filter((item) => filter.status === 'all' || item.status.kind === filter.status);
