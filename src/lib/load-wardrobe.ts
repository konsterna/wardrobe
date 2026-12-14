import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import type { WardrobeData } from '../domain/types';
import { sampleItems, sampleOutfits } from '../data/sample';
import { parseWardrobeJson } from '../data/parse';

const GENERATED_PATH = join(process.cwd(), 'src', 'data', 'generated', 'wardrobe-data.json');

/** Server-side only: reads generated data if present, else sample data. */
export const loadWardrobe = (): WardrobeData => {
  if (!existsSync(GENERATED_PATH)) {
    return { items: sampleItems, outfits: sampleOutfits };
  }
  const raw: unknown = JSON.parse(readFileSync(GENERATED_PATH, 'utf8'));
  const parsed = parseWardrobeJson(raw);
  if (!parsed.ok) {
    throw new Error(`Generated wardrobe data is invalid: ${parsed.error.kind}`);
  }
  return parsed.value;
};
