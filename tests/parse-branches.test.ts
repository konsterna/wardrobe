import { describe, expect, it } from 'vitest';
import { parseItemsCsv, parseOutfitsCsv, parseWardrobeJson } from '@/data/parse';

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

describe('parse error branches', () => {
  it('rejects a bad category', () => {
    expect(parseItemsCsv(row({ category: 'hats' })).ok).toBe(false);
  });
  it('rejects included spare buttons without a count', () => {
    expect(parseItemsCsv(row({ spareButtons: 'included' })).ok).toBe(false);
  });
  it('rejects a price amount without a currency', () => {
    expect(parseItemsCsv(row({ priceAmount: '100' })).ok).toBe(false);
  });
  it('rejects a bad currency and a non-integer price', () => {
    expect(parseItemsCsv(row({ priceAmount: '100', priceCurrency: 'XXX' })).ok).toBe(false);
    expect(parseItemsCsv(row({ priceAmount: '10.5', priceCurrency: 'USD' })).ok).toBe(false);
  });
  it('rejects an empty brand', () => {
    expect(parseItemsCsv(row({ brand: '' })).ok).toBe(false);
  });
  it('rejects a bad spare-buttons value', () => {
    expect(parseItemsCsv(row({ spareButtons: 'maybe' })).ok).toBe(false);
  });
  it('rejects an unterminated CSV quote', () => {
    expect(parseItemsCsv(`${header}\n"MSOT7301,rest\n`).ok).toBe(false);
  });
  it('rejects outfits with a bad code and a missing column', () => {
    expect(
      parseOutfitsCsv('season,weekday,purpose,itemCodes,note\nwinter,monday,standard,XXXX,\n').ok,
    ).toBe(false);
    expect(parseOutfitsCsv('weekday,itemCodes,note\nmonday,MSOT7301,\n').ok).toBe(false);
  });
  it('rejects JSON with wrong shapes', () => {
    expect(parseWardrobeJson({ items: 'x', outfits: [] }).ok).toBe(false);
    expect(parseWardrobeJson({ items: [{ code: 1 }], outfits: [] }).ok).toBe(false);
    expect(parseWardrobeJson(null).ok).toBe(false);
    expect(parseWardrobeJson([1, 2]).ok).toBe(false);
  });
  it('rejects JSON whose outfit references an unknown item', () => {
    const r = parseWardrobeJson({
      items: [{
        code: 'MSOT7301', brand: 'B', name: 'N', category: 'outerwear', color: 'Black', size: 'M',
        serial: '', status: 'owned', priceAmount: '', priceCurrency: '', spareButtons: 'unknown',
        spareButtonCount: '', notes: '', productUrl: '', imagePath: '',
      }],
      outfits: [
        { season: 'winter', weekday: 'monday', purpose: 'standard', itemCodes: 'ASTP1001', note: '' },
      ],
    });
    expect(r.ok).toBe(false);
  });
});
