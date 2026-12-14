import { describe, expect, it } from 'vitest';
import { parseItemsCsv, parseOutfitsCsv, parseWardrobeJson } from '@/data/parse';

const itemsHeader =
  'code,brand,name,category,color,size,serial,status,priceAmount,priceCurrency,spareButtons,spareButtonCount,notes,productUrl,imagePath';

describe('parseItemsCsv', () => {
  it('parses a full item row into domain types', () => {
    const csv = `${itemsHeader}\nMSOT7301,Meridian Studio,Wool Overcoat,outerwear,Charcoal,M,1,owned,320,USD,included,2,Long coat,https://example.com/coat,/images/msot7301.jpg\n`;
    const r = parseItemsCsv(csv);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const item = r.value[0];
      if (item === undefined) {
        throw new Error('expected one item');
      }
      expect(item.code).toBe('MSOT7301');
      expect(item.status.kind).toBe('owned');
      expect(item.spareButtons).toEqual({ kind: 'included', count: 2 });
      expect(item.price).toEqual({ kind: 'some', value: { amount: 320, currency: 'USD' } });
      expect(item.serial).toEqual({ kind: 'some', value: '1' });
    }
  });

  it('parses empty optional fields as none / unknown', () => {
    const csv = `${itemsHeader}\nASTP1001,Atlas,Plain Tee,tops,White,L,,candidate,,,unknown,,,,\n`;
    const r = parseItemsCsv(csv);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const item = r.value[0];
      if (item === undefined) {
        throw new Error('expected one item');
      }
      expect(item.serial.kind).toBe('none');
      expect(item.price.kind).toBe('none');
      expect(item.spareButtons.kind).toBe('unknown');
    }
  });

  it('rejects a bad status and a bad code', () => {
    const badStatus = `${itemsHeader}\nMSOT7301,Meridian Studio,Coat,outerwear,Black,M,1,lost,320,USD,included,2,,,\n`;
    expect(parseItemsCsv(badStatus).ok).toBe(false);
    const badCode = `${itemsHeader}\nnope,Meridian Studio,Coat,outerwear,Black,M,1,owned,320,USD,included,2,,,\n`;
    expect(parseItemsCsv(badCode).ok).toBe(false);
  });

  it('rejects a missing header column', () => {
    expect(parseItemsCsv('a,b,c\n1,2,3\n').ok).toBe(false);
  });
});

describe('parseOutfitsCsv', () => {
  const outfitsHeader = 'season,weekday,purpose,itemCodes,note';

  it('parses v2 rows with season, weekday, purpose, codes, and note', () => {
    const csv = `${outfitsHeader}\nwinter,monday,standard,MSOT7301;ASTP1001,Office day\n`;
    const r = parseOutfitsCsv(csv);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const outfit = r.value[0];
      if (outfit === undefined) {
        throw new Error('expected one outfit');
      }
      expect(outfit.season).toBe('winter');
      expect(outfit.weekday).toBe('monday');
      expect(outfit.purpose).toBe('standard');
      expect(outfit.itemCodes).toHaveLength(2);
      expect(outfit.note).toEqual({ kind: 'some', value: 'Office day' });
    }
  });

  it('trims the purpose label', () => {
    const r = parseOutfitsCsv(`${outfitsHeader}\nsummer,sunday,  hiking  ,ASTP1001,\n`);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[0]?.purpose).toBe('hiking');
    }
  });

  it('rejects an unknown weekday', () => {
    expect(
      parseOutfitsCsv(`${outfitsHeader}\nwinter,funday,standard,MSOT7301,\n`).ok,
    ).toBe(false);
  });

  it('rejects an unknown season', () => {
    expect(
      parseOutfitsCsv(`${outfitsHeader}\nrainy,monday,standard,MSOT7301,\n`),
    ).toEqual({ ok: false, error: { kind: 'bad-value', field: 'season', raw: 'rainy' } });
  });

  it('rejects an empty or blank purpose', () => {
    expect(parseOutfitsCsv(`${outfitsHeader}\nwinter,monday,,MSOT7301,\n`)).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'purpose', raw: '' },
    });
    expect(parseOutfitsCsv(`${outfitsHeader}\nwinter,monday,   ,MSOT7301,\n`).ok).toBe(false);
  });

  it('rejects duplicate (season, weekday, purpose) rows', () => {
    const csv = `${outfitsHeader}\nwinter,monday,standard,MSOT7301,\nwinter,monday,standard,ASTP1001,\n`;
    expect(parseOutfitsCsv(csv)).toEqual({
      ok: false, error: { kind: 'bad-value', field: 'outfit', raw: 'duplicate-outfit' },
    });
  });

  it('allows the same weekday with a different purpose or a different season', () => {
    const csv = [
      outfitsHeader,
      'winter,saturday,standard,MSOT7301,',
      'winter,saturday,live,ASTP1001,',
      'summer,saturday,standard,ASTP1001,',
      '',
    ].join('\n');
    const r = parseOutfitsCsv(csv);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toHaveLength(3);
    }
  });

  it('rejects the v1 header', () => {
    expect(parseOutfitsCsv('weekday,itemCodes,note\nmonday,MSOT7301,\n')).toEqual({
      ok: false, error: { kind: 'missing-column', column: 'season' },
    });
  });
});

describe('parseWardrobeJson', () => {
  it('round-trips string records and rejects non-objects', () => {
    const good = parseWardrobeJson({
      items: [
        {
          code: 'MSOT7301', brand: 'Meridian Studio', name: 'Wool Overcoat', category: 'outerwear',
          color: 'Charcoal', size: 'M', serial: '1', status: 'owned', priceAmount: '320',
          priceCurrency: 'USD', spareButtons: 'included', spareButtonCount: '2', notes: '',
          productUrl: '', imagePath: '',
        },
      ],
      outfits: [
        { season: 'winter', weekday: 'monday', purpose: 'standard', itemCodes: 'MSOT7301', note: '' },
      ],
    });
    expect(good.ok).toBe(true);
    if (good.ok) {
      expect(good.value.outfits[0]?.season).toBe('winter');
      expect(good.value.outfits[0]?.purpose).toBe('standard');
    }
    expect(parseWardrobeJson('nope').ok).toBe(false);
    expect(parseWardrobeJson({ items: [] }).ok).toBe(false);
  });
});
