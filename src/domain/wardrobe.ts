import { err, ok, type Result } from './result';
import type { Item, ManagementCode, Outfit, WardrobeData } from './types';

export type WardrobeError =
  | { readonly kind: 'duplicate-code'; readonly code: ManagementCode }
  | { readonly kind: 'unknown-outfit-reference'; readonly code: ManagementCode };

export const validateWardrobe = (data: WardrobeData): Result<WardrobeData, WardrobeError> => {
  const codes = data.items.map((item) => item.code);
  const duplicate = codes.find((code, index) => codes.indexOf(code) !== index);
  if (duplicate !== undefined) {
    return err({ kind: 'duplicate-code', code: duplicate });
  }
  const known = new Set(codes);
  const missing = data.outfits.flatMap((outfit) => outfit.itemCodes).find((code) => !known.has(code));
  if (missing !== undefined) {
    return err({ kind: 'unknown-outfit-reference', code: missing });
  }
  return ok(data);
};

export type ResolvedOutfit = {
  readonly weekday: Outfit['weekday'];
  readonly items: readonly Item[];
  readonly note: Outfit['note'];
};

export const resolveOutfit = (items: readonly Item[], outfit: Outfit): ResolvedOutfit => ({
  weekday: outfit.weekday,
  items: outfit.itemCodes.flatMap((code) => {
    const found = items.find((item) => item.code === code);
    return found === undefined ? [] : [found];
  }),
  note: outfit.note,
});

export const findItemByCode = (items: readonly Item[], code: ManagementCode): Item | undefined =>
  items.find((item) => item.code === code);

export const searchItems = (items: readonly Item[], query: string): readonly Item[] => {
  const q = query.trim().toLowerCase();
  if (q === '') {
    return items;
  }
  return items.filter(
    (item) =>
      item.code.toLowerCase().includes(q) ||
      item.brand.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q),
  );
};
