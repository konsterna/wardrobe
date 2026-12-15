// Build-time static JSON API generation (ADR 0033). Runs right after
// data generation in `prebuild`, in every build environment (GitHub
// Actions and Cloudflare Pages alike): reads the generated wardrobe
// data through the same loader the app uses and writes the four
// /api/v1/ documents under public/, which the static export copies
// into out/. Output is gitignored.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadWardrobe } from '../src/lib/load-wardrobe';
import { buildMeta } from '../src/lib/api/build-meta';
import { buildItemsDocument } from '../src/lib/api/build-items';
import { buildOutfitsDocument } from '../src/lib/api/build-outfits';
import { buildWardrobeDocument } from '../src/lib/api/build-wardrobe';

const OUTPUT_DIR = join(process.cwd(), 'public', 'api', 'v1');

const writeDocument = (fileName: string, document: unknown): void => {
  writeFileSync(join(OUTPUT_DIR, fileName), `${JSON.stringify(document, null, 2)}\n`, 'utf8');
};

const main = (): void => {
  const data = loadWardrobe();
  const generatedAt = new Date().toISOString();
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeDocument('meta.json', buildMeta(data, generatedAt));
  writeDocument('items.json', buildItemsDocument(data, generatedAt));
  writeDocument('outfits.json', buildOutfitsDocument(data, generatedAt));
  writeDocument('wardrobe.json', buildWardrobeDocument(data, generatedAt));
  console.log(
    `Wrote API v1 documents for ${String(data.items.length)} items and ${String(data.outfits.length)} outfits to public/api/v1.`,
  );
};

main();
