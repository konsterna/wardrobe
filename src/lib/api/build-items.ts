import type { Option } from '../../domain/result';
import type {
  Currency,
  Item,
  ItemCategory,
  ItemStatus,
  SpareButtons,
  WardrobeData,
} from '../../domain/types';
import { API_VERSION, type ApiDocumentMeta } from './build-meta';

export type ApiPrice = {
  readonly amount: number;
  readonly currency: Currency;
};

/** One register item as plain JSON: Options become null, unions flatten to their kind. */
export type ApiItem = {
  readonly code: string;
  readonly brand: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly color: string;
  readonly size: string;
  readonly serial: string | null;
  readonly status: ItemStatus['kind'];
  readonly price: ApiPrice | null;
  readonly spareButtons: SpareButtons['kind'];
  readonly spareButtonCount: number | null;
  readonly notes: string | null;
  readonly productUrl: string | null;
  readonly imagePath: string | null;
};

/** The subset of an item an outfit carries inline, so outfits need no join. */
export type ApiItemSummary = {
  readonly code: string;
  readonly brand: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly color: string;
  readonly size: string;
};

const orNull = <T>(option: Option<T>): T | null => (option.kind === 'some' ? option.value : null);

export const toApiItem = (item: Item): ApiItem => ({
  code: item.code,
  brand: item.brand,
  name: item.name,
  category: item.category,
  color: item.color,
  size: item.size,
  serial: orNull(item.serial),
  status: item.status.kind,
  price: orNull(item.price),
  spareButtons: item.spareButtons.kind,
  spareButtonCount: item.spareButtons.kind === 'included' ? item.spareButtons.count : null,
  notes: orNull(item.notes),
  productUrl: orNull(item.productUrl),
  imagePath: orNull(item.imagePath),
});

export const toApiItemSummary = (item: Item): ApiItemSummary => ({
  code: item.code,
  brand: item.brand,
  name: item.name,
  category: item.category,
  color: item.color,
  size: item.size,
});

/** All items as API objects, sorted by management code. */
export const buildApiItems = (data: WardrobeData): readonly ApiItem[] =>
  data.items.map(toApiItem).toSorted((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));

export type ApiItemsDocument = {
  readonly meta: ApiDocumentMeta;
  readonly items: readonly ApiItem[];
};

export const buildItemsDocument = (data: WardrobeData, generatedAt: string): ApiItemsDocument => {
  const items = buildApiItems(data);
  return {
    meta: { apiVersion: API_VERSION, generatedAt, count: items.length },
    items,
  };
};
