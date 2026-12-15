import { groupOutfitsBySeason, resolveOutfit } from '../../domain/wardrobe';
import type { Season, WardrobeData, Weekday } from '../../domain/types';
import { API_VERSION, type ApiDocumentMeta } from './build-meta';
import { toApiItemSummary, type ApiItemSummary } from './build-items';

/**
 * One outfit as plain JSON. `itemCodes` is the register's reference
 * list; `items` is the same list resolved to summaries, so a reader
 * never has to join against the item list.
 */
export type ApiOutfit = {
  readonly season: Season;
  readonly weekday: Weekday;
  readonly purpose: string;
  readonly note: string | null;
  readonly itemCodes: readonly string[];
  readonly items: readonly ApiItemSummary[];
};

/**
 * All outfits as API objects, in season order (winter, spring,
 * summer, autumn), then weekday Monday first, then purpose in
 * first-seen order - the grouping order of the domain core.
 * Resolution is defensive: a code with no matching item stays in
 * `itemCodes` but contributes no summary (build validation rejects
 * such data before this runs, so it cannot occur in practice).
 */
export const buildApiOutfits = (data: WardrobeData): readonly ApiOutfit[] =>
  groupOutfitsBySeason(data.outfits).flatMap((group) =>
    group.outfits.map((outfit) => {
      const resolved = resolveOutfit(data.items, outfit);
      return {
        season: outfit.season,
        weekday: outfit.weekday,
        purpose: outfit.purpose,
        note: outfit.note.kind === 'some' ? outfit.note.value : null,
        itemCodes: outfit.itemCodes.map((itemCode) => itemCode),
        items: resolved.items.map(toApiItemSummary),
      };
    }),
  );

export type ApiOutfitsDocument = {
  readonly meta: ApiDocumentMeta;
  readonly outfits: readonly ApiOutfit[];
};

export const buildOutfitsDocument = (
  data: WardrobeData,
  generatedAt: string,
): ApiOutfitsDocument => {
  const outfits = buildApiOutfits(data);
  return {
    meta: { apiVersion: API_VERSION, generatedAt, count: outfits.length },
    outfits,
  };
};
