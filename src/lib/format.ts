import { assertNever, type Option } from '../domain/result';
import type { Item, ItemCategory, ItemStatus, SpareButtons } from '../domain/types';
import type { Messages } from '../i18n/messages';

export const optionOr = (value: Option<string>, fallback: string): string =>
  value.kind === 'some' ? value.value : fallback;

export const formatPrice = (item: Item, fallback: string): string =>
  item.price.kind === 'some' ? `${item.price.value.currency} ${String(item.price.value.amount)}` : fallback;

export const statusKindName = (kind: ItemStatus['kind'], messages: Messages): string => {
  switch (kind) {
    case 'owned': return messages.statuses.owned;
    case 'ordered': return messages.statuses.ordered;
    case 'considering': return messages.statuses.considering;
    case 'candidate': return messages.statuses.candidate;
    default: return assertNever(kind);
  }
};

export const statusName = (status: ItemStatus, messages: Messages): string =>
  statusKindName(status.kind, messages);

export const statusLabel = (item: Item, messages: Messages): string =>
  statusName(item.status, messages);

export const categoryName = (category: ItemCategory, messages: Messages): string => {
  switch (category) {
    case 'outerwear': return messages.categories.outerwear;
    case 'tops': return messages.categories.tops;
    case 'bottoms': return messages.categories.bottoms;
    case 'footwear': return messages.categories.footwear;
    case 'accessories': return messages.categories.accessories;
    default: return assertNever(category);
  }
};

export const categoryLabel = (item: Item, messages: Messages): string =>
  categoryName(item.category, messages);

export const spareLabel = (spare: SpareButtons, messages: Messages): string => {
  switch (spare.kind) {
    case 'included': return `${messages.spare.included} (${String(spare.count)})`;
    case 'not-included': return messages.spare.notIncluded;
    case 'unknown': return messages.spare.unknown;
    default: return assertNever(spare);
  }
};
