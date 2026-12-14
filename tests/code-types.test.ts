import { describe, expect, it } from 'vitest';
import { parseManagementCode, typeLettersOf } from '@/domain/code';
import { registeredCategoryFor } from '@/config/code-types';
import { itemToRecord, parseItemRecord, parseItemsCsv } from '@/data/parse';
import { sampleItems } from '@/data/sample';

const itemRecord = (
  patch: Readonly<Record<string, string>>,
): Readonly<Record<string, string>> => ({
  code: 'MSOT7301', brand: 'Meridian Studio', name: 'Coat', category: 'outerwear',
  color: 'Black', size: 'M', serial: '', status: 'owned', priceAmount: '', priceCurrency: '',
  spareButtons: 'unknown', spareButtonCount: '', notes: '', productUrl: '', imagePath: '',
  ...patch,
});

describe('parseManagementCode validates shape only (ADR 0025)', () => {
  it('accepts type letters that are not in the registry', () => {
    expect(parseManagementCode('MSXX7301').ok).toBe(true);
    expect(parseManagementCode('ABZZ9999').ok).toBe(true);
    expect(parseManagementCode('ZZSH0000').ok).toBe(true);
  });

  it('rejects digits inside the letter segments', () => {
    expect(parseManagementCode('M1OT7301').ok).toBe(false);
    expect(parseManagementCode('MS0T7301').ok).toBe(false);
  });

  it('rejects letters inside the digit segment', () => {
    expect(parseManagementCode('MSOT730A').ok).toBe(false);
    expect(parseManagementCode('MSOTABCD').ok).toBe(false);
  });

  it('reports every malformed code as bad-format', () => {
    const r = parseManagementCode('MS0T7301');
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toEqual({ kind: 'bad-format', raw: 'MS0T7301' });
    }
  });
});

describe('typeLettersOf', () => {
  it('extracts the 2-letter type segment', () => {
    const parsed = parseManagementCode('RBSH2201');
    if (!parsed.ok) {
      throw new Error('test code must parse');
    }
    expect(typeLettersOf(parsed.value)).toBe('SH');
  });
});

describe('type registry', () => {
  it('maps the coarse and fine-grained type letters to categories', () => {
    expect(registeredCategoryFor('OT')).toBe('outerwear');
    expect(registeredCategoryFor('TP')).toBe('tops');
    expect(registeredCategoryFor('BT')).toBe('bottoms');
    expect(registeredCategoryFor('FT')).toBe('footwear');
    expect(registeredCategoryFor('AC')).toBe('accessories');
    expect(registeredCategoryFor('SH')).toBe('tops');
    expect(registeredCategoryFor('PO')).toBe('tops');
    expect(registeredCategoryFor('KN')).toBe('tops');
    expect(registeredCategoryFor('CD')).toBe('tops');
    expect(registeredCategoryFor('TS')).toBe('tops');
    expect(registeredCategoryFor('PT')).toBe('bottoms');
    expect(registeredCategoryFor('CP')).toBe('accessories');
  });

  it('returns undefined for unregistered type letters', () => {
    expect(registeredCategoryFor('ZZ')).toBeUndefined();
    expect(registeredCategoryFor('XX')).toBeUndefined();
  });
});

describe('registry consistency in parseItemRecord', () => {
  it.each([
    ['MSOT7301', 'outerwear'],
    ['RBTP2201', 'tops'],
    ['MSBT3102', 'bottoms'],
    ['HFFT4201', 'footwear'],
    ['KCAC5101', 'accessories'],
    ['RBSH2201', 'tops'],
    ['MSPO1101', 'tops'],
    ['MSKN1101', 'tops'],
    ['MSCD1101', 'tops'],
    ['ASTS1001', 'tops'],
    ['MSPT3061', 'bottoms'],
    ['MSCP2623', 'accessories'],
  ])('accepts registered %s with matching category %s', (code, category) => {
    const r = parseItemRecord(itemRecord({ code, category }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.category).toBe(category);
    }
  });

  it('rejects a registered type whose category column disagrees', () => {
    const r = parseItemRecord(itemRecord({ code: 'MSOT7301', category: 'tops' }));
    expect(r).toEqual({
      ok: false,
      error: {
        kind: 'category-mismatch',
        code: 'MSOT7301',
        registeredCategory: 'outerwear',
        declaredCategory: 'tops',
      },
    });
  });

  it('rejects a fine-grained registered type with a wrong category', () => {
    const r = parseItemRecord(itemRecord({ code: 'MSPT3061', category: 'tops' }));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.error).toEqual({
        kind: 'category-mismatch',
        code: 'MSPT3061',
        registeredCategory: 'bottoms',
        declaredCategory: 'tops',
      });
    }
  });

  it('accepts unregistered type letters and keeps the category column value', () => {
    const r = parseItemRecord(itemRecord({ code: 'MSZZ7301', category: 'bottoms' }));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value.code).toBe('MSZZ7301');
      expect(r.value.category).toBe('bottoms');
    }
    expect(parseItemRecord(itemRecord({ code: 'ABXX0001', category: 'footwear' })).ok).toBe(true);
  });

  it('applies the same rule through the CSV parser', () => {
    const header =
      'code,brand,name,category,color,size,serial,status,priceAmount,priceCurrency,spareButtons,spareButtonCount,notes,productUrl,imagePath';
    const shirt = `${header}\nRBSH2201,Riverbend,Oxford Shirt,tops,White,M,,owned,,,unknown,,,,\n`;
    expect(parseItemsCsv(shirt).ok).toBe(true);
    const coatAsTops = `${header}\nMSOT7301,Meridian Studio,Coat,tops,Black,M,,owned,,,unknown,,,,\n`;
    expect(parseItemsCsv(coatAsTops).ok).toBe(false);
  });
});

describe('sample data under the new rules', () => {
  it('round-trips every sample item through the item parser', () => {
    const failures = sampleItems
      .map((item) => parseItemRecord(itemToRecord(item)))
      .filter((r) => !r.ok);
    expect(failures).toEqual([]);
  });

  it('demonstrates a fine-grained type: the sample tee uses TS for tops', () => {
    const tee = sampleItems.find((item) => item.code === 'ASTS1001');
    if (tee === undefined) {
      throw new Error('sample tee ASTS1001 missing');
    }
    expect(tee.category).toBe('tops');
    expect(typeLettersOf(tee.code)).toBe('TS');
  });
});
