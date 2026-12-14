import { describe, expect, it } from 'vitest';
import { parseManagementCode } from '@/domain/code';
import { findItemByCode, resolveOutfit, searchItems, validateWardrobe } from '@/domain/wardrobe';
import { sampleOutfits, sampleItems } from '@/data/sample';

describe('parseManagementCode', () => {
  it('accepts brand + type + 4 digits', () => {
    const r = parseManagementCode('MSOT7301');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toBe('MSOT7301');
    }
  });

  it('rejects lowercase and wrong lengths', () => {
    expect(parseManagementCode('msot7301').ok).toBe(false);
    expect(parseManagementCode('MSOT730').ok).toBe(false);
    expect(parseManagementCode('MSOT73011').ok).toBe(false);
  });

  it('rejects an unknown category segment', () => {
    const r = parseManagementCode('MSXX7301');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('unknown-type-code');
    }
  });
});

describe('validateWardrobe', () => {
  it('accepts the sample data', () => {
    const r = validateWardrobe({ items: sampleItems, outfits: sampleOutfits });
    expect(r.ok).toBe(true);
  });

  it('rejects duplicate item codes', () => {
    const first = sampleItems[0];
    if (first === undefined) {
      throw new Error('sample must not be empty');
    }
    const r = validateWardrobe({ items: [first, first], outfits: [] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('duplicate-code');
    }
  });

  it('rejects an outfit referencing a non-existent code', () => {
    const bad = parseManagementCode('ZZOT9999');
    if (!bad.ok) {
      throw new Error('test code must parse');
    }
    const r = validateWardrobe({
      items: sampleItems,
      outfits: [{ weekday: 'monday', itemCodes: [bad.value], note: { kind: 'none' } }],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('unknown-outfit-reference');
    }
  });
});

describe('resolveOutfit and search', () => {
  it('resolves outfit codes to items in order', () => {
    const outfit = sampleOutfits[0];
    if (outfit === undefined) {
      throw new Error('sample outfits must not be empty');
    }
    const resolved = resolveOutfit(sampleItems, outfit);
    expect(resolved.items.map((i) => i.code)).toEqual([...outfit.itemCodes]);
  });

  it('finds an item by exact code', () => {
    const first = sampleItems[0];
    if (first === undefined) {
      throw new Error('sample must not be empty');
    }
    expect(findItemByCode(sampleItems, first.code)?.name).toBe(first.name);
  });

  it('searches by code fragment, brand, and name case-insensitively', () => {
    expect(searchItems(sampleItems, '7301').length).toBeGreaterThan(0);
    expect(searchItems(sampleItems, 'meridian').length).toBeGreaterThan(0);
    expect(searchItems(sampleItems, 'no-such-thing')).toEqual([]);
    expect(searchItems(sampleItems, '')).toEqual([...sampleItems]);
  });
});
