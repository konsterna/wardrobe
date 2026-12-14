// Build-time data generation (ADR 0002). Fetches spreadsheet CSV exports
// when the secret env vars exist (private instance only); otherwise the
// committed sample data is written. Output is gitignored.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseItemsCsv, parseOutfitsCsv, itemToRecord, outfitToRecord } from '../src/data/parse';
import { sampleItems, sampleOutfits } from '../src/data/sample';
import { validateWardrobe } from '../src/domain/wardrobe';
import type { Item, Outfit } from '../src/domain/types';

const OUTPUT = join(process.cwd(), 'src', 'data', 'generated', 'wardrobe-data.json');

const fetchCsv = async (url: string): Promise<string> => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Spreadsheet fetch failed with status ${String(response.status)}`);
  }
  return response.text();
};

const loadItems = async (): Promise<readonly Item[]> => {
  const url = process.env['SPREADSHEET_CSV_URL'];
  if (url === undefined || url === '') {
    return sampleItems;
  }
  const parsed = parseItemsCsv(await fetchCsv(url));
  if (!parsed.ok) {
    throw new Error(`Items CSV is invalid: ${parsed.error.kind}`);
  }
  return parsed.value;
};

const loadOutfits = async (): Promise<readonly Outfit[]> => {
  const url = process.env['SPREADSHEET_OUTFITS_CSV_URL'];
  if (url === undefined || url === '') {
    return sampleOutfits;
  }
  const parsed = parseOutfitsCsv(await fetchCsv(url));
  if (!parsed.ok) {
    throw new Error(`Outfits CSV is invalid: ${parsed.error.kind}`);
  }
  return parsed.value;
};

const main = async (): Promise<void> => {
  const items = await loadItems();
  const outfits = await loadOutfits();
  const validated = validateWardrobe({ items, outfits });
  if (!validated.ok) {
    throw new Error(`Wardrobe data is invalid: ${validated.error.kind}`);
  }
  const payload = {
    items: items.map(itemToRecord),
    outfits: outfits.map(outfitToRecord),
  };
  mkdirSync(dirname(OUTPUT), { recursive: true });
  writeFileSync(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${String(items.length)} items and ${String(outfits.length)} outfits to generated data.`);
};

await main();
