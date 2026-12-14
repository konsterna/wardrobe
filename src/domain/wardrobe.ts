import { err, ok, type Result } from './result';
import type { Item, ManagementCode, Outfit, Season, WardrobeData } from './types';
import { SEASONS, WEEKDAYS } from './types';

export type WardrobeError =
  | { readonly kind: 'duplicate-code'; readonly code: ManagementCode }
  | { readonly kind: 'duplicate-outfit'; readonly outfit: Outfit }
  | { readonly kind: 'unknown-outfit-reference'; readonly code: ManagementCode };

const outfitKey = (outfit: Outfit): string =>
  `${outfit.season}|${outfit.weekday}|${outfit.purpose}`;

/** (season, weekday, purpose) identifies an outfit; returns the first repeat. */
export const findDuplicateOutfit = (outfits: readonly Outfit[]): Outfit | undefined =>
  outfits.find((outfit, index) => outfits.findIndex((o) => outfitKey(o) === outfitKey(outfit)) !== index);

export const validateWardrobe = (data: WardrobeData): Result<WardrobeData, WardrobeError> => {
  const codes = data.items.map((item) => item.code);
  const duplicate = codes.find((code, index) => codes.indexOf(code) !== index);
  if (duplicate !== undefined) {
    return err({ kind: 'duplicate-code', code: duplicate });
  }
  const duplicateOutfit = findDuplicateOutfit(data.outfits);
  if (duplicateOutfit !== undefined) {
    return err({ kind: 'duplicate-outfit', outfit: duplicateOutfit });
  }
  const known = new Set(codes);
  const missing = data.outfits.flatMap((outfit) => outfit.itemCodes).find((code) => !known.has(code));
  if (missing !== undefined) {
    return err({ kind: 'unknown-outfit-reference', code: missing });
  }
  return ok(data);
};

export type ResolvedOutfit = {
  readonly season: Outfit['season'];
  readonly weekday: Outfit['weekday'];
  readonly purpose: Outfit['purpose'];
  readonly items: readonly Item[];
  readonly note: Outfit['note'];
};

export const resolveOutfit = (items: readonly Item[], outfit: Outfit): ResolvedOutfit => ({
  season: outfit.season,
  weekday: outfit.weekday,
  purpose: outfit.purpose,
  items: outfit.itemCodes.flatMap((code) => {
    const found = items.find((item) => item.code === code);
    return found === undefined ? [] : [found];
  }),
  note: outfit.note,
});

export type SeasonOutfits = {
  readonly season: Season;
  readonly outfits: readonly Outfit[];
};

/**
 * Groups outfits by season in calendar order, keeping only seasons
 * present in the data. Within a season, outfits are ordered by
 * weekday (Monday first); outfits sharing a weekday keep their
 * first-seen order, which is the purpose order.
 */
export const groupOutfitsBySeason = (outfits: readonly Outfit[]): readonly SeasonOutfits[] =>
  SEASONS.flatMap((season) => {
    const inSeason = outfits.filter((outfit) => outfit.season === season);
    if (inSeason.length === 0) {
      return [];
    }
    const ordered = WEEKDAYS.flatMap((weekday) =>
      inSeason.filter((outfit) => outfit.weekday === weekday),
    );
    return [{ season, outfits: ordered }];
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
