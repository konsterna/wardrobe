import { describe, expect, it } from 'vitest';
import {
  itemToRecord, outfitToRecord, parseItemRecord, parseItemsCsv, parseOutfitRecord,
  parseOutfitsCsv, parseWardrobeJson,
} from '@/data/parse';
import { sampleItems, sampleOutfits } from '@/data/sample';

const header =
  'code,brand,name,category,color,size,serial,status,priceAmount,priceCurrency,spareButtons,spareButtonCount,notes,productUrl,imagePath';
const row = (patch: Readonly<Record<string, string>>): string => {
  const base: Readonly<Record<string, string>> = {
    code: 'MSOT7301', brand: 'Meridian Studio', name: 'Coat', category: 'outerwear', color: 'Black',
    size: 'M', serial: '', status: 'owned', priceAmount: '', priceCurrency: '',
    spareButtons: 'unknown', spareButtonCount: '', notes: '', productUrl: '', imagePath: '',
  };
  const merged = { ...base, ...patch };
  return `${header}\n${header.split(',').map((c) => merged[c] ?? '').join(',')}\n`;
};

const validJsonItem: Readonly<Record<string, string>> = {
  code: 'MSOT7301', brand: 'Meridian Studio', name: 'Wool Overcoat', category: 'outerwear',
  color: 'Charcoal', size: 'M', serial: '1', status: 'owned', priceAmount: '320',
  priceCurrency: 'USD', spareButtons: 'included', spareButtonCount: '2', notes: '',
  productUrl: '', imagePath: '',
};

describe('CSV enum values not exercised elsewhere', () => {
  it.each([
    ['MSBT7301', 'bottoms'],
    ['MSFT7301', 'footwear'],
    ['MSAC7301', 'accessories'],
  ])('accepts code %s with the %s category', (code, category) => {
    const r = parseItemsCsv(row({ code, category }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[0]?.category).toBe(category);
    }
  });

  it.each(['ordered', 'considering'])('accepts the %s status', (status) => {
    const r = parseItemsCsv(row({ status }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[0]?.status.kind).toBe(status);
    }
  });

  it.each(['JPY', 'EUR', 'GBP', 'KRW'])('accepts the %s currency', (priceCurrency) => {
    const r = parseItemsCsv(row({ priceAmount: '100', priceCurrency }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[0]?.price).toEqual({
        kind: 'some', value: { amount: 100, currency: priceCurrency },
      });
    }
  });

  it('accepts spare buttons that are not included', () => {
    const r = parseItemsCsv(row({ spareButtons: 'not-included' }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[0]?.spareButtons).toEqual({ kind: 'not-included' });
    }
  });
});

describe('parseItemRecord with missing keys', () => {
  it('rejects a record with no code at all', () => {
    expect(parseItemRecord({})).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'code', raw: '' },
    });
  });

  it('rejects a record with no category', () => {
    expect(parseItemRecord({ code: 'MSOT7301' })).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'category', raw: '' },
    });
  });

  it('rejects a record with no status', () => {
    expect(parseItemRecord({ code: 'MSTP7301', category: 'tops' })).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'status', raw: '' },
    });
  });

  it('rejects a record with no spare-buttons value (price keys also absent)', () => {
    const r = parseItemRecord({ code: 'MSTP7301', category: 'tops', status: 'owned' });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'spareButtons', raw: '' },
    });
  });

  it('rejects included spare buttons when the count key is absent', () => {
    const r = parseItemRecord({
      code: 'MSTP7301', category: 'tops', status: 'owned', spareButtons: 'included',
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'spareButtonCount', raw: '' },
    });
  });

  it('rejects a record whose name key is absent but brand is present', () => {
    const r = parseItemRecord({
      code: 'MSTP7301', category: 'tops', status: 'owned', spareButtons: 'unknown',
      brand: 'Meridian Studio',
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'name', raw: '' },
    });
  });

  it('rejects a record whose brand key is absent but name is present', () => {
    const r = parseItemRecord({
      code: 'MSTP7301', category: 'tops', status: 'owned', spareButtons: 'unknown',
      name: 'Coat',
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'brand', raw: '' },
    });
  });

  it('defaults every absent optional key on a minimal valid record', () => {
    const r = parseItemRecord({
      code: 'MSTP7301', category: 'tops', status: 'owned', spareButtons: 'unknown',
      brand: 'Meridian Studio', name: 'Coat',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.color).toBe('');
      expect(r.value.size).toBe('');
      expect(r.value.serial).toEqual({ kind: 'none' });
      expect(r.value.price).toEqual({ kind: 'none' });
      expect(r.value.notes).toEqual({ kind: 'none' });
      expect(r.value.productUrl).toEqual({ kind: 'none' });
      expect(r.value.imagePath).toEqual({ kind: 'none' });
    }
  });
});

describe('parseOutfitRecord with missing keys', () => {
  it('rejects a record with no season at all', () => {
    expect(parseOutfitRecord({})).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'season', raw: '' },
    });
  });

  it('rejects a record with a bad season', () => {
    expect(parseOutfitRecord({ season: 'rainy' })).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'season', raw: 'rainy' },
    });
  });

  it('rejects a record with no weekday', () => {
    expect(parseOutfitRecord({ season: 'winter' })).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'weekday', raw: '' },
    });
  });

  it('rejects a record with no purpose', () => {
    expect(parseOutfitRecord({ season: 'winter', weekday: 'monday' })).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'purpose', raw: '' },
    });
  });

  it('defaults absent item codes and note to empty', () => {
    const r = parseOutfitRecord({ season: 'winter', weekday: 'monday', purpose: 'standard' });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.season).toBe('winter');
      expect(r.value.purpose).toBe('standard');
      expect(r.value.itemCodes).toEqual([]);
      expect(r.value.note).toEqual({ kind: 'none' });
    }
  });
});

describe('CSV structural edges', () => {
  it('rejects empty input as a missing first column', () => {
    expect(parseItemsCsv('')).toEqual({
      ok: false, error: { kind: 'missing-column', column: 'code' },
    });
    expect(parseOutfitsCsv('')).toEqual({
      ok: false, error: { kind: 'missing-column', column: 'season' },
    });
  });

  it('pads a short data row with empty cells before validating it', () => {
    const r = parseItemsCsv(`${header}\nMSOT7301,Meridian Studio,Coat\n`);
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'category', raw: '' },
    });
  });
});

describe('parseWardrobeJson failure paths', () => {
  it('rejects a non-object entry in items', () => {
    expect(parseWardrobeJson({ items: ['nope'], outfits: [] })).toEqual({
      ok: false, error: { kind: 'bad-shape', detail: 'record must be an object' },
    });
  });

  it('rejects a non-object entry in outfits', () => {
    expect(parseWardrobeJson({ items: [validJsonItem], outfits: [42] })).toEqual({
      ok: false, error: { kind: 'bad-shape', detail: 'record must be an object' },
    });
  });

  it('rejects outfits that are not an array', () => {
    expect(parseWardrobeJson({ items: [], outfits: 'x' }).ok).toBe(false);
  });

  it('propagates an item parse failure', () => {
    const r = parseWardrobeJson({
      items: [{ ...validJsonItem, category: 'hats' }],
      outfits: [],
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'category', raw: 'hats' },
    });
  });

  it('propagates an outfit parse failure', () => {
    const r = parseWardrobeJson({
      items: [validJsonItem],
      outfits: [
        { season: 'winter', weekday: 'funday', purpose: 'standard', itemCodes: 'MSOT7301', note: '' },
      ],
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'weekday', raw: 'funday' },
    });
  });

  it('rejects duplicate outfits at the wardrobe validation step', () => {
    const outfit = {
      season: 'winter', weekday: 'monday', purpose: 'standard', itemCodes: 'MSOT7301', note: '',
    };
    const r = parseWardrobeJson({
      items: [validJsonItem],
      outfits: [outfit, outfit],
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'wardrobe', raw: 'duplicate-outfit' },
    });
  });

  it('rejects duplicate item codes at the wardrobe validation step', () => {
    const r = parseWardrobeJson({
      items: [validJsonItem, validJsonItem],
      outfits: [],
    });
    expect(r).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'wardrobe', raw: 'duplicate-code' },
    });
  });
});

describe('record conversion', () => {
  it('serializes a fully populated item and round-trips it', () => {
    const csv = `${header}\nMSOT7301,Meridian Studio,Wool Overcoat,outerwear,Charcoal,M,1,owned,320,USD,included,2,Long coat,https://example.com/coat,/images/msot7301.jpg\n`;
    const parsed = parseItemsCsv(csv);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      const item = parsed.value[0];
      if (item === undefined) {
        throw new Error('expected one item');
      }
      const record = itemToRecord(item);
      expect(record).toEqual({
        code: 'MSOT7301', brand: 'Meridian Studio', name: 'Wool Overcoat',
        category: 'outerwear', color: 'Charcoal', size: 'M', serial: '1', status: 'owned',
        priceAmount: '320', priceCurrency: 'USD', spareButtons: 'included',
        spareButtonCount: '2', notes: 'Long coat', productUrl: 'https://example.com/coat',
        imagePath: '/images/msot7301.jpg',
      });
      expect(parseItemRecord(record)).toEqual({ ok: true, value: item });
    }
  });

  it('serializes empty options and a missing price as empty strings', () => {
    const parsed = parseItemsCsv(row({ priceAmount: '', priceCurrency: '' }));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      const item = parsed.value[0];
      if (item === undefined) {
        throw new Error('expected one item');
      }
      const record = itemToRecord(item);
      expect(record['serial']).toBe('');
      expect(record['priceAmount']).toBe('');
      expect(record['priceCurrency']).toBe('');
      expect(record['spareButtonCount']).toBe('');
      expect(record['notes']).toBe('');
      expect(record['productUrl']).toBe('');
      expect(record['imagePath']).toBe('');
    }
  });

  it('serializes a sample item with a price but no optional text', () => {
    const scarf = sampleItems.find((item) => item.code === 'KCAC5101');
    if (scarf === undefined) {
      throw new Error('sample scarf missing');
    }
    const record = itemToRecord(scarf);
    expect(record['priceAmount']).toBe('45');
    expect(record['priceCurrency']).toBe('USD');
    expect(record['spareButtons']).toBe('not-included');
    expect(record['spareButtonCount']).toBe('');
    expect(record['productUrl']).toBe('');
  });

  it('serializes outfits with and without a note, including season and purpose', () => {
    const monday = sampleOutfits[0];
    const tuesday = sampleOutfits[1];
    if (monday === undefined || tuesday === undefined) {
      throw new Error('sample outfits missing');
    }
    expect(outfitToRecord(monday)).toEqual({
      season: 'winter',
      weekday: 'monday',
      purpose: 'standard',
      itemCodes: 'MSOT7301;RBTP2201;NBBT3102;HFFT4201',
      note: 'Office day',
    });
    expect(outfitToRecord(tuesday)['note']).toBe('');
    expect(parseOutfitRecord(outfitToRecord(monday))).toEqual({ ok: true, value: monday });
  });
});
