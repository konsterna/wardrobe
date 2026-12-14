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
  it('parses weekday rows with semicolon-separated codes', () => {
    const csv = 'weekday,itemCodes,note\nmonday,MSOT7301;ASTP1001,Office day\n';
    const r = parseOutfitsCsv(csv);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const outfit = r.value[0];
      if (outfit === undefined) {
        throw new Error('expected one outfit');
      }
      expect(outfit.weekday).toBe('monday');
      expect(outfit.itemCodes).toHaveLength(2);
      expect(outfit.note).toEqual({ kind: 'some', value: 'Office day' });
    }
  });

  it('rejects an unknown weekday', () => {
    expect(parseOutfitsCsv('weekday,itemCodes,note\nfunday,MSOT7301,\n').ok).toBe(false);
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
      outfits: [{ weekday: 'monday', itemCodes: 'MSOT7301', note: '' }],
    });
    expect(good.ok).toBe(true);
    expect(parseWardrobeJson('nope').ok).toBe(false);
    expect(parseWardrobeJson({ items: [] }).ok).toBe(false);
  });
});
