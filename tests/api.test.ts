import { describe, expect, it } from 'vitest';
import { parseManagementCode } from '@/domain/code';
import { parsePurpose } from '@/domain/purpose';
import { none } from '@/domain/result';
import type { Item, ManagementCode, Outfit, Purpose, WardrobeData } from '@/domain/types';
import { sampleItems, sampleOutfits } from '@/data/sample';
import { buildMeta } from '@/lib/api/build-meta';
import { buildApiItems, buildItemsDocument, toApiItem } from '@/lib/api/build-items';
import { buildApiOutfits, buildOutfitsDocument } from '@/lib/api/build-outfits';
import { buildWardrobeDocument } from '@/lib/api/build-wardrobe';

const GENERATED_AT = '2026-12-15T00:00:00.000Z';
const sampleData: WardrobeData = { items: sampleItems, outfits: sampleOutfits };

const code = (raw: string): ManagementCode => {
  const parsed = parseManagementCode(raw);
  if (!parsed.ok) {
    throw new Error(`test code must parse: ${raw}`);
  }
  return parsed.value;
};

const purpose = (raw: string): Purpose => {
  const parsed = parsePurpose(raw);
  if (!parsed.ok) {
    throw new Error(`test purpose must parse: ${raw}`);
  }
  return parsed.value;
};

const bareItem: Item = {
  code: code('ZZTP9001'),
  brand: 'Test Brand',
  name: 'Test Item',
  category: 'tops',
  color: 'Red',
  size: 'M',
  serial: none,
  status: { kind: 'owned' },
  price: none,
  spareButtons: { kind: 'unknown' },
  notes: none,
  productUrl: none,
  imagePath: none,
};

describe('buildMeta', () => {
  it('identifies the API version and echoes the build timestamp', () => {
    const meta = buildMeta(sampleData, GENERATED_AT);
    expect(meta.apiVersion).toBe('1');
    expect(meta.generatedAt).toBe(GENERATED_AT);
    expect(meta.description.length).toBeGreaterThan(0);
  });

  it('counts items and outfits from the data', () => {
    expect(buildMeta(sampleData, GENERATED_AT).counts).toEqual({ items: 9, outfits: 8 });
    expect(buildMeta({ items: [], outfits: [] }, GENERATED_AT).counts).toEqual({
      items: 0,
      outfits: 0,
    });
  });

  it('lists the fixed vocabularies in model order', () => {
    const { vocabularies } = buildMeta(sampleData, GENERATED_AT);
    expect(vocabularies.categories).toEqual([
      'outerwear',
      'tops',
      'bottoms',
      'footwear',
      'accessories',
    ]);
    expect(vocabularies.statuses).toEqual(['owned', 'ordered', 'considering', 'candidate']);
    expect(vocabularies.seasons).toEqual(['winter', 'spring', 'summer', 'autumn']);
    expect(vocabularies.weekdays).toEqual([
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]);
  });

  it('derives purposes from the observed outfits, sorted', () => {
    expect(buildMeta(sampleData, GENERATED_AT).vocabularies.purposes).toEqual([
      'hiking',
      'live',
      'standard',
    ]);
    const outfit: Outfit = {
      season: 'spring',
      weekday: 'monday',
      purpose: purpose('zebra'),
      itemCodes: [],
      note: none,
    };
    const other: Outfit = { ...outfit, weekday: 'tuesday', purpose: purpose('apple') };
    const meta = buildMeta({ items: [], outfits: [outfit, other, outfit] }, GENERATED_AT);
    expect(meta.vocabularies.purposes).toEqual(['apple', 'zebra']);
  });

  it('describes every item and outfit field', () => {
    const { fields } = buildMeta(sampleData, GENERATED_AT);
    const itemFields = [
      'code',
      'brand',
      'name',
      'category',
      'color',
      'size',
      'serial',
      'status',
      'price',
      'spareButtons',
      'spareButtonCount',
      'notes',
      'productUrl',
      'imagePath',
    ];
    const outfitFields = ['season', 'weekday', 'purpose', 'note', 'itemCodes', 'items'];
    itemFields.forEach((field) => {
      expect(fields.item[field], `item field ${field}`).toBeTypeOf('string');
      expect(fields.item[field]?.length).toBeGreaterThan(0);
    });
    outfitFields.forEach((field) => {
      expect(fields.outfit[field], `outfit field ${field}`).toBeTypeOf('string');
      expect(fields.outfit[field]?.length).toBeGreaterThan(0);
    });
    expect(Object.keys(fields.item).sort()).toEqual([...itemFields].sort());
    expect(Object.keys(fields.outfit).sort()).toEqual([...outfitFields].sort());
  });

  it('notes explain prices and code references', () => {
    const { notes } = buildMeta(sampleData, GENERATED_AT);
    expect(notes).toContain('Prices include a currency code; amounts are in that currency.');
    expect(notes).toContain('itemCodes in outfits reference items by their code.');
  });
});

describe('buildApiItems', () => {
  it('sorts items by code', () => {
    expect(buildApiItems(sampleData).map((item) => item.code)).toEqual([
      'ASTS1001',
      'HFFT4201',
      'KCAC5101',
      'LNAC5201',
      'MSOT7301',
      'MSOT7302',
      'NBBT3102',
      'RBTP2201',
      'STFT4301',
    ]);
    const reversed: WardrobeData = { items: [...sampleItems].reverse(), outfits: [] };
    expect(buildApiItems(reversed).map((item) => item.code)).toEqual(
      buildApiItems(sampleData).map((item) => item.code),
    );
  });

  it('restructures price into an amount/currency object', () => {
    const coat = buildApiItems(sampleData).find((item) => item.code === 'MSOT7301');
    expect(coat?.price).toEqual({ amount: 320, currency: 'USD' });
  });

  it('flattens status and spare buttons to register-shaped fields', () => {
    const items = buildApiItems(sampleData);
    const coat = items.find((item) => item.code === 'MSOT7301');
    expect(coat?.status).toBe('owned');
    expect(coat?.spareButtons).toBe('included');
    expect(coat?.spareButtonCount).toBe(2);
    const trousers = items.find((item) => item.code === 'NBBT3102');
    expect(trousers?.spareButtons).toBe('not-included');
    expect(trousers?.spareButtonCount).toBeNull();
    const sneakers = items.find((item) => item.code === 'STFT4301');
    expect(sneakers?.status).toBe('ordered');
    expect(sneakers?.spareButtons).toBe('unknown');
    expect(sneakers?.spareButtonCount).toBeNull();
  });

  it('preserves absent optional values as null', () => {
    const api = toApiItem(bareItem);
    expect(api.price).toBeNull();
    expect(api.serial).toBeNull();
    expect(api.notes).toBeNull();
    expect(api.productUrl).toBeNull();
    expect(api.imagePath).toBeNull();
    const secondCopy = buildApiItems(sampleData).find((item) => item.code === 'MSOT7302');
    expect(secondCopy?.serial).toBe('2');
    expect(secondCopy?.imagePath).toBeNull();
  });

  it('wraps items in a document with a small meta block', () => {
    const doc = buildItemsDocument(sampleData, GENERATED_AT);
    expect(doc.meta).toEqual({ apiVersion: '1', generatedAt: GENERATED_AT, count: 9 });
    expect(doc.items).toEqual(buildApiItems(sampleData));
  });
});

describe('buildApiOutfits', () => {
  it('orders outfits by season, then weekday, then first-seen purpose', () => {
    const outfits = buildApiOutfits(sampleData);
    expect(outfits.map((outfit) => `${outfit.season}/${outfit.weekday}/${outfit.purpose}`)).toEqual(
      [
        'winter/monday/standard',
        'winter/tuesday/standard',
        'winter/wednesday/standard',
        'winter/thursday/standard',
        'winter/friday/standard',
        'winter/saturday/live',
        'winter/sunday/standard',
        'summer/sunday/hiking',
      ],
    );
  });

  it('resolves item summaries so no join is needed', () => {
    const first = buildApiOutfits(sampleData)[0];
    expect(first?.itemCodes).toEqual(['MSOT7301', 'RBTP2201', 'NBBT3102', 'HFFT4201']);
    expect(first?.items).toEqual([
      {
        code: 'MSOT7301',
        brand: 'Meridian Studio',
        name: 'Wool Overcoat',
        category: 'outerwear',
        color: 'Charcoal',
        size: 'M',
      },
      {
        code: 'RBTP2201',
        brand: 'Riverbend',
        name: 'Oxford Shirt',
        category: 'tops',
        color: 'White',
        size: 'M',
      },
      {
        code: 'NBBT3102',
        brand: 'Northbound',
        name: 'Tapered Trousers',
        category: 'bottoms',
        color: 'Black',
        size: '30',
      },
      {
        code: 'HFFT4201',
        brand: 'Harbor',
        name: 'Leather Loafers',
        category: 'footwear',
        color: 'Black',
        size: '9',
      },
    ]);
    expect(first?.note).toBe('Office day');
    expect(buildApiOutfits(sampleData)[1]?.note).toBeNull();
  });

  it('keeps unknown codes in itemCodes but omits them from resolved items', () => {
    const outfit: Outfit = {
      season: 'spring',
      weekday: 'monday',
      purpose: purpose('standard'),
      itemCodes: [code('ZZTP9001'), code('ZZTP9999')],
      note: none,
    };
    const built = buildApiOutfits({ items: [bareItem], outfits: [outfit] });
    expect(built[0]?.itemCodes).toEqual(['ZZTP9001', 'ZZTP9999']);
    expect(built[0]?.items.map((item) => item.code)).toEqual(['ZZTP9001']);
  });

  it('wraps outfits in a document with a small meta block', () => {
    const doc = buildOutfitsDocument(sampleData, GENERATED_AT);
    expect(doc.meta).toEqual({ apiVersion: '1', generatedAt: GENERATED_AT, count: 8 });
    expect(doc.outfits).toEqual(buildApiOutfits(sampleData));
  });
});

describe('buildWardrobeDocument', () => {
  it('composes exactly the meta, items, and outfits of the split documents', () => {
    const wardrobe = buildWardrobeDocument(sampleData, GENERATED_AT);
    expect(wardrobe.meta).toEqual(buildMeta(sampleData, GENERATED_AT));
    expect(wardrobe.items).toEqual(buildItemsDocument(sampleData, GENERATED_AT).items);
    expect(wardrobe.outfits).toEqual(buildOutfitsDocument(sampleData, GENERATED_AT).outfits);
  });

  it('is deterministic for the same input and timestamp', () => {
    const first = JSON.stringify(buildWardrobeDocument(sampleData, GENERATED_AT), null, 2);
    const second = JSON.stringify(buildWardrobeDocument(sampleData, GENERATED_AT), null, 2);
    expect(first).toBe(second);
  });

  it('changes only in generatedAt when the timestamp changes', () => {
    const other = '2027-01-01T00:00:00.000Z';
    const first = JSON.stringify(buildWardrobeDocument(sampleData, GENERATED_AT), null, 2);
    const second = JSON.stringify(buildWardrobeDocument(sampleData, other), null, 2);
    expect(second.replaceAll(other, GENERATED_AT)).toBe(first);
  });

  it('keeps the sample item fully populated for prompt consumers', () => {
    const wardrobe = buildWardrobeDocument(sampleData, GENERATED_AT);
    const coat = wardrobe.items.find((item) => item.code === 'MSOT7301');
    expect(coat).toEqual({
      code: 'MSOT7301',
      brand: 'Meridian Studio',
      name: 'Wool Overcoat',
      category: 'outerwear',
      color: 'Charcoal',
      size: 'M',
      serial: '1',
      status: 'owned',
      price: { amount: 320, currency: 'USD' },
      spareButtons: 'included',
      spareButtonCount: 2,
      notes: 'Long coat for cold days',
      productUrl: 'https://example.com/items/msot7301',
      imagePath: '/images/items/MSOT7301.jpg',
    });
  });
});
