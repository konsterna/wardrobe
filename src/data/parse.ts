import { err, none, ok, some, type Option, type Result } from '../domain/result';
import { parseManagementCode, typeLettersOf } from '../domain/code';
import { registeredCategoryFor } from '../config/code-types';
import { parsePurpose } from '../domain/purpose';
import type {
  Currency, Item, ItemCategory, ItemStatus, Outfit, Price, Season, SpareButtons, WardrobeData,
} from '../domain/types';
import { WEEKDAYS } from '../domain/types';
import { findDuplicateOutfit, validateWardrobe } from '../domain/wardrobe';
import { parseCsv } from './csv';

export type ParseError =
  | { readonly kind: 'csv'; readonly detail: string }
  | { readonly kind: 'missing-column'; readonly column: string }
  | { readonly kind: 'bad-value'; readonly field: string; readonly raw: string }
  | { readonly kind: 'bad-shape'; readonly detail: string }
  | {
      readonly kind: 'category-mismatch';
      readonly code: string;
      readonly registeredCategory: ItemCategory;
      readonly declaredCategory: ItemCategory;
    };

type Row = Readonly<Record<string, string>>;

const ITEM_COLUMNS: readonly string[] = [
  'code', 'brand', 'name', 'category', 'color', 'size', 'serial', 'status',
  'priceAmount', 'priceCurrency', 'spareButtons', 'spareButtonCount',
  'notes', 'productUrl', 'imagePath',
];
const OUTFIT_COLUMNS: readonly string[] = ['season', 'weekday', 'purpose', 'itemCodes', 'note'];

const optionalText = (raw: string): Option<string> => (raw === '' ? none : some(raw));

const parseCategory = (raw: string): Result<ItemCategory, ParseError> => {
  switch (raw) {
    case 'outerwear': return ok('outerwear');
    case 'tops': return ok('tops');
    case 'bottoms': return ok('bottoms');
    case 'footwear': return ok('footwear');
    case 'accessories': return ok('accessories');
    default: return err({ kind: 'bad-value', field: 'category', raw });
  }
};

const parseStatus = (raw: string): Result<ItemStatus, ParseError> => {
  switch (raw) {
    case 'owned': return ok({ kind: 'owned' });
    case 'ordered': return ok({ kind: 'ordered' });
    case 'considering': return ok({ kind: 'considering' });
    case 'candidate': return ok({ kind: 'candidate' });
    default: return err({ kind: 'bad-value', field: 'status', raw });
  }
};

const parseCurrency = (raw: string): Result<Currency, ParseError> => {
  switch (raw) {
    case 'USD': return ok('USD');
    case 'JPY': return ok('JPY');
    case 'EUR': return ok('EUR');
    case 'GBP': return ok('GBP');
    case 'KRW': return ok('KRW');
    default: return err({ kind: 'bad-value', field: 'priceCurrency', raw });
  }
};

const parsePositiveInt = (raw: string, field: string): Result<number, ParseError> => {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0
    ? ok(value)
    : err({ kind: 'bad-value', field, raw });
};

const parsePrice = (row: Row): Result<Option<Price>, ParseError> => {
  const amountRaw = row['priceAmount'] ?? '';
  const currencyRaw = row['priceCurrency'] ?? '';
  if (amountRaw === '' && currencyRaw === '') {
    return ok(none);
  }
  if (amountRaw === '' || currencyRaw === '') {
    return err({ kind: 'bad-value', field: 'price', raw: `${amountRaw}/${currencyRaw}` });
  }
  const amount = parsePositiveInt(amountRaw, 'priceAmount');
  if (!amount.ok) {
    return amount;
  }
  const currency = parseCurrency(currencyRaw);
  return currency.ok ? ok(some({ amount: amount.value, currency: currency.value })) : currency;
};

const parseSpareButtons = (row: Row): Result<SpareButtons, ParseError> => {
  const raw = row['spareButtons'] ?? '';
  switch (raw) {
    case 'not-included': return ok({ kind: 'not-included' });
    case 'unknown': return ok({ kind: 'unknown' });
    case 'included': {
      const count = parsePositiveInt(row['spareButtonCount'] ?? '', 'spareButtonCount');
      return count.ok ? ok({ kind: 'included', count: count.value }) : count;
    }
    default: return err({ kind: 'bad-value', field: 'spareButtons', raw });
  }
};

export const parseItemRecord = (row: Row): Result<Item, ParseError> => {
  const code = parseManagementCode(row['code'] ?? '');
  if (!code.ok) {
    return err({ kind: 'bad-value', field: 'code', raw: row['code'] ?? '' });
  }
  const category = parseCategory(row['category'] ?? '');
  if (!category.ok) {
    return category;
  }
  // ADR 0025: a registered type segment must agree with the category
  // column; an unregistered segment defers to the column entirely.
  const registeredCategory = registeredCategoryFor(typeLettersOf(code.value));
  if (registeredCategory !== undefined && registeredCategory !== category.value) {
    return err({
      kind: 'category-mismatch',
      code: code.value,
      registeredCategory,
      declaredCategory: category.value,
    });
  }
  const status = parseStatus(row['status'] ?? '');
  if (!status.ok) {
    return status;
  }
  const price = parsePrice(row);
  if (!price.ok) {
    return price;
  }
  const spareButtons = parseSpareButtons(row);
  if (!spareButtons.ok) {
    return spareButtons;
  }
  const brand = row['brand'] ?? '';
  const name = row['name'] ?? '';
  if (brand === '' || name === '') {
    return err({ kind: 'bad-value', field: brand === '' ? 'brand' : 'name', raw: '' });
  }
  return ok({
    code: code.value,
    brand,
    name,
    category: category.value,
    color: row['color'] ?? '',
    size: row['size'] ?? '',
    serial: optionalText(row['serial'] ?? ''),
    status: status.value,
    price: price.value,
    spareButtons: spareButtons.value,
    notes: optionalText(row['notes'] ?? ''),
    productUrl: optionalText(row['productUrl'] ?? ''),
    imagePath: optionalText(row['imagePath'] ?? ''),
  });
};

const parseSeason = (raw: string): Result<Season, ParseError> => {
  switch (raw) {
    case 'winter': return ok('winter');
    case 'spring': return ok('spring');
    case 'summer': return ok('summer');
    case 'autumn': return ok('autumn');
    default: return err({ kind: 'bad-value', field: 'season', raw });
  }
};

export const parseOutfitRecord = (row: Row): Result<Outfit, ParseError> => {
  const season = parseSeason(row['season'] ?? '');
  if (!season.ok) {
    return season;
  }
  const weekdayRaw = row['weekday'] ?? '';
  const weekday = WEEKDAYS.find((d) => d === weekdayRaw);
  if (weekday === undefined) {
    return err({ kind: 'bad-value', field: 'weekday', raw: weekdayRaw });
  }
  const purposeRaw = row['purpose'] ?? '';
  const purpose = parsePurpose(purposeRaw);
  if (!purpose.ok) {
    return err({ kind: 'bad-value', field: 'purpose', raw: purposeRaw });
  }
  const codeResults = (row['itemCodes'] ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .map((part) => parseManagementCode(part));
  const bad = codeResults.find((r) => !r.ok);
  if (bad !== undefined) {
    return err({ kind: 'bad-value', field: 'itemCodes', raw: row['itemCodes'] ?? '' });
  }
  return ok({
    season: season.value,
    weekday,
    purpose: purpose.value,
    itemCodes: codeResults.flatMap((r) => (r.ok ? [r.value] : [])),
    note: optionalText(row['note'] ?? ''),
  });
};

const rowsToRecords = (
  rows: readonly (readonly string[])[],
  columns: readonly string[],
): Result<readonly Row[], ParseError> => {
  const header = rows[0];
  if (header === undefined) {
    return err({ kind: 'missing-column', column: columns[0] ?? '' });
  }
  const missing = columns.find((column) => !header.includes(column));
  if (missing !== undefined) {
    return err({ kind: 'missing-column', column: missing });
  }
  return ok(
    rows.slice(1)
      .filter((cells) => cells.some((cell) => cell !== ''))
      .map((cells) =>
        header.reduce<Readonly<Record<string, string>>>(
          (acc, column, index) => ({ ...acc, [column]: cells[index] ?? '' }),
          {},
        ),
      ),
  );
};

const parseCsvRecords = (
  text: string,
  columns: readonly string[],
): Result<readonly Row[], ParseError> => {
  const csv = parseCsv(text);
  return csv.ok ? rowsToRecords(csv.value, columns) : err({ kind: 'csv', detail: csv.error.kind });
};

const collect = <T>(results: readonly Result<T, ParseError>[]): Result<readonly T[], ParseError> => {
  const bad = results.find((r): r is { readonly ok: false; readonly error: ParseError } => !r.ok);
  return bad ?? ok(results.flatMap((r) => (r.ok ? [r.value] : [])));
};

export const parseItemsCsv = (text: string): Result<readonly Item[], ParseError> => {
  const records = parseCsvRecords(text, ITEM_COLUMNS);
  return records.ok ? collect(records.value.map(parseItemRecord)) : records;
};

export const parseOutfitsCsv = (text: string): Result<readonly Outfit[], ParseError> => {
  const records = parseCsvRecords(text, OUTFIT_COLUMNS);
  if (!records.ok) {
    return records;
  }
  const outfits = collect(records.value.map(parseOutfitRecord));
  if (!outfits.ok) {
    return outfits;
  }
  return findDuplicateOutfit(outfits.value) === undefined
    ? outfits
    : err({ kind: 'bad-value', field: 'outfit', raw: 'duplicate-outfit' });
};

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const stringRecord = (value: unknown): Result<Row, ParseError> => {
  if (!isRecord(value)) {
    return err({ kind: 'bad-shape', detail: 'record must be an object' });
  }
  const entries = Object.entries(value).flatMap(([k, v]) =>
    typeof v === 'string' ? [[k, v] as const] : [],
  );
  if (entries.length !== Object.keys(value).length) {
    return err({ kind: 'bad-shape', detail: 'record values must be strings' });
  }
  return ok(
    entries.reduce<Readonly<Record<string, string>>>(
      (acc, [k, v]) => ({ ...acc, [k]: v }),
      {},
    ),
  );
};

export const parseWardrobeJson = (value: unknown): Result<WardrobeData, ParseError> => {
  if (!isRecord(value)) {
    return err({ kind: 'bad-shape', detail: 'root must be an object' });
  }
  const rawItems = value['items'];
  const rawOutfits = value['outfits'];
  if (!Array.isArray(rawItems) || !Array.isArray(rawOutfits)) {
    return err({ kind: 'bad-shape', detail: 'items and outfits must be arrays' });
  }
  const itemRecords = collect(rawItems.map(stringRecord));
  if (!itemRecords.ok) {
    return itemRecords;
  }
  const outfitRecords = collect(rawOutfits.map(stringRecord));
  if (!outfitRecords.ok) {
    return outfitRecords;
  }
  const items = collect(itemRecords.value.map(parseItemRecord));
  if (!items.ok) {
    return items;
  }
  const outfits = collect(outfitRecords.value.map(parseOutfitRecord));
  if (!outfits.ok) {
    return outfits;
  }
  const data: WardrobeData = { items: items.value, outfits: outfits.value };
  const validated = validateWardrobe(data);
  return validated.ok ? ok(data) : err({ kind: 'bad-value', field: 'wardrobe', raw: validated.error.kind });
};

export const itemToRecord = (item: Item): Row => ({
  code: item.code,
  brand: item.brand,
  name: item.name,
  category: item.category,
  color: item.color,
  size: item.size,
  serial: item.serial.kind === 'some' ? item.serial.value : '',
  status: item.status.kind,
  priceAmount: item.price.kind === 'some' ? String(item.price.value.amount) : '',
  priceCurrency: item.price.kind === 'some' ? item.price.value.currency : '',
  spareButtons: item.spareButtons.kind,
  spareButtonCount: item.spareButtons.kind === 'included' ? String(item.spareButtons.count) : '',
  notes: item.notes.kind === 'some' ? item.notes.value : '',
  productUrl: item.productUrl.kind === 'some' ? item.productUrl.value : '',
  imagePath: item.imagePath.kind === 'some' ? item.imagePath.value : '',
});

export const outfitToRecord = (outfit: Outfit): Row => ({
  season: outfit.season,
  weekday: outfit.weekday,
  purpose: outfit.purpose,
  itemCodes: outfit.itemCodes.join(';'),
  note: outfit.note.kind === 'some' ? outfit.note.value : '',
});
