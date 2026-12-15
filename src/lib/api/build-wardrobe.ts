import type { WardrobeData } from '../../domain/types';
import { buildMeta, type ApiMeta } from './build-meta';
import { buildApiItems, type ApiItem } from './build-items';
import { buildApiOutfits, type ApiOutfit } from './build-outfits';

/**
 * The combined, prompt-ready document: the full self-description,
 * every item, and every outfit with resolved item summaries. The
 * parts are built by the same builders as the split documents, so
 * wardrobe.json never drifts from items.json / outfits.json.
 */
export type ApiWardrobeDocument = {
  readonly meta: ApiMeta;
  readonly items: readonly ApiItem[];
  readonly outfits: readonly ApiOutfit[];
};

export const buildWardrobeDocument = (
  data: WardrobeData,
  generatedAt: string,
): ApiWardrobeDocument => ({
  meta: buildMeta(data, generatedAt),
  items: buildApiItems(data),
  outfits: buildApiOutfits(data),
});
