import { describe, expect, it } from 'vitest';
import { parseManagementCode } from '@/domain/code';
import { parsePurpose } from '@/domain/purpose';
import {
  findItemByCode, groupOutfitsBySeason, resolveOutfit, searchItems, validateWardrobe,
} from '@/domain/wardrobe';
import type { Outfit, Purpose, Season, Weekday } from '@/domain/types';
import { none } from '@/domain/result';
import { sampleOutfits, sampleItems } from '@/data/sample';

const purpose = (raw: string): Purpose => {
  const parsed = parsePurpose(raw);
  if (!parsed.ok) {
    throw new Error(`test purpose must parse: ${raw}`);
  }
  return parsed.value;
};

const outfitOn = (season: Season, weekday: Weekday, rawPurpose: string): Outfit => ({
  season,
  weekday,
  purpose: purpose(rawPurpose),
  itemCodes: [],
  note: none,
});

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

  it('accepts any brand and type letters; categories live in the registry, not the grammar', () => {
    const r = parseManagementCode('MSXX7301');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toBe('MSXX7301');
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
      outfits: [
        {
          season: 'winter', weekday: 'monday', purpose: purpose('standard'),
          itemCodes: [bad.value], note: { kind: 'none' },
        },
      ],
    });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('unknown-outfit-reference');
    }
  });

  it('rejects duplicate (season, weekday, purpose) outfits', () => {
    const first = sampleOutfits[0];
    if (first === undefined) {
      throw new Error('sample outfits must not be empty');
    }
    const r = validateWardrobe({ items: sampleItems, outfits: [first, first] });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error.kind).toBe('duplicate-outfit');
    }
  });
});

describe('parsePurpose', () => {
  it('accepts a non-empty label and trims it', () => {
    expect(parsePurpose('  hiking ')).toEqual({ ok: true, value: 'hiking' });
  });

  it('rejects empty and blank labels', () => {
    const empty = parsePurpose('');
    expect(empty.ok).toBe(false);
    if (!empty.ok) {
      expect(empty.error.kind).toBe('empty-purpose');
    }
    expect(parsePurpose('   ').ok).toBe(false);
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
    expect(resolved.season).toBe(outfit.season);
    expect(resolved.weekday).toBe(outfit.weekday);
    expect(resolved.purpose).toBe(outfit.purpose);
  });
});

describe('groupOutfitsBySeason', () => {
  it('keeps only seasons present, in calendar order', () => {
    const groups = groupOutfitsBySeason([
      outfitOn('summer', 'sunday', 'hiking'),
      outfitOn('winter', 'monday', 'standard'),
      outfitOn('spring', 'monday', 'standard'),
    ]);
    expect(groups.map((g) => g.season)).toEqual(['winter', 'spring', 'summer']);
  });

  it('orders weekdays Monday-first and keeps first-seen purpose order within a day', () => {
    const groups = groupOutfitsBySeason([
      outfitOn('winter', 'saturday', 'live'),
      outfitOn('winter', 'monday', 'standard'),
      outfitOn('winter', 'saturday', 'standard'),
      outfitOn('winter', 'wednesday', 'standard'),
    ]);
    const winter = groups[0];
    if (winter === undefined) {
      throw new Error('expected a winter group');
    }
    expect(winter.outfits.map((o) => `${o.weekday}/${o.purpose}`)).toEqual([
      'monday/standard',
      'wednesday/standard',
      'saturday/live',
      'saturday/standard',
    ]);
  });

  it('returns no groups for no outfits', () => {
    expect(groupOutfitsBySeason([])).toEqual([]);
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
