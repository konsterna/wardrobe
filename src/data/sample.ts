import { none, some } from '../domain/result';
import type { Item, Outfit } from '../domain/types';
import { parseManagementCode } from '../domain/code';

const code = (raw: string): Item['code'] => {
  const parsed = parseManagementCode(raw);
  if (!parsed.ok) {
    throw new Error(`Invalid sample code: ${raw}`);
  }
  return parsed.value;
};

export const sampleItems: readonly Item[] = [
  {
    code: code('MSOT7301'), brand: 'Meridian Studio', name: 'Wool Overcoat', category: 'outerwear',
    color: 'Charcoal', size: 'M', serial: some('1'), status: { kind: 'owned' },
    price: some({ amount: 320, currency: 'USD' }), spareButtons: { kind: 'included', count: 2 },
    notes: some('Long coat for cold days'), productUrl: some('https://example.com/items/msot7301'),
    imagePath: none,
  },
  {
    code: code('MSOT7302'), brand: 'Meridian Studio', name: 'Wool Overcoat', category: 'outerwear',
    color: 'Charcoal', size: 'M', serial: some('2'), status: { kind: 'owned' },
    price: some({ amount: 320, currency: 'USD' }), spareButtons: { kind: 'included', count: 2 },
    notes: some('Second copy of the same coat, tracked as an individual item'),
    productUrl: some('https://example.com/items/msot7301'), imagePath: none,
  },
  {
    code: code('RBTP2201'), brand: 'Riverbend', name: 'Oxford Shirt', category: 'tops',
    color: 'White', size: 'M', serial: none, status: { kind: 'owned' },
    price: some({ amount: 85, currency: 'USD' }), spareButtons: { kind: 'included', count: 1 },
    notes: none, productUrl: some('https://example.com/items/rbtp2201'), imagePath: none,
  },
  {
    code: code('NBTP3102'), brand: 'Northbound', name: 'Tapered Trousers', category: 'bottoms',
    color: 'Black', size: '30', serial: none, status: { kind: 'owned' },
    price: some({ amount: 110, currency: 'USD' }), spareButtons: { kind: 'not-included' },
    notes: none, productUrl: some('https://example.com/items/nbtp3102'), imagePath: none,
  },
  {
    code: code('HFFT4201'), brand: 'Harbor', name: 'Leather Loafers', category: 'footwear',
    color: 'Black', size: '9', serial: none, status: { kind: 'owned' },
    price: some({ amount: 180, currency: 'USD' }), spareButtons: { kind: 'not-included' },
    notes: some('Weekday staple'), productUrl: some('https://example.com/items/hfft4201'),
    imagePath: none,
  },
  {
    code: code('STFT4301'), brand: 'Stratus', name: 'Rain Sneakers', category: 'footwear',
    color: 'Gray', size: '9', serial: none, status: { kind: 'ordered' },
    price: some({ amount: 140, currency: 'USD' }), spareButtons: { kind: 'unknown' },
    notes: some('Waterproof pair for rainy days'), productUrl: some('https://example.com/items/stft4301'),
    imagePath: none,
  },
  {
    code: code('ASTP1001'), brand: 'Atlas', name: 'Plain Tee', category: 'tops',
    color: 'White', size: 'L', serial: none, status: { kind: 'candidate' },
    price: some({ amount: 25, currency: 'USD' }), spareButtons: { kind: 'not-included' },
    notes: none, productUrl: some('https://example.com/items/astp1001'), imagePath: none,
  },
  {
    code: code('KCAC5101'), brand: 'Kite', name: 'Wool Scarf', category: 'accessories',
    color: 'Navy', size: 'One size', serial: none, status: { kind: 'owned' },
    price: some({ amount: 45, currency: 'USD' }), spareButtons: { kind: 'not-included' },
    notes: none, productUrl: none, imagePath: none,
  },
  {
    code: code('LNAC5201'), brand: 'Lumen', name: 'Card Holder', category: 'accessories',
    color: 'Brown', size: 'One size', serial: none, status: { kind: 'considering' },
    price: some({ amount: 60, currency: 'USD' }), spareButtons: { kind: 'unknown' },
    notes: none, productUrl: some('https://example.com/items/lnac5201'), imagePath: none,
  },
];

const outfit = (weekday: Outfit['weekday'], codes: readonly string[], note: string): Outfit => ({
  weekday,
  itemCodes: codes.map((raw) => {
    const parsed = parseManagementCode(raw);
    if (!parsed.ok) {
      throw new Error(`Invalid sample outfit code: ${raw}`);
    }
    return parsed.value;
  }),
  note: note === '' ? none : some(note),
});

export const sampleOutfits: readonly Outfit[] = [
  outfit('monday', ['MSOT7301', 'RBTP2201', 'NBTP3102', 'HFFT4201'], 'Office day'),
  outfit('tuesday', ['RBTP2201', 'NBTP3102', 'HFFT4201'], ''),
  outfit('wednesday', ['MSOT7302', 'RBTP2201', 'NBTP3102', 'HFFT4201'], 'Second coat copy'),
  outfit('thursday', ['RBTP2201', 'NBTP3102', 'STFT4301'], 'Rain expected'),
  outfit('friday', ['ASTP1001', 'NBTP3102', 'HFFT4201'], 'Casual Friday'),
  outfit('saturday', ['ASTP1001', 'NBTP3102', 'STFT4301', 'KCAC5101'], ''),
  outfit('sunday', ['ASTP1001', 'KCAC5101'], 'Rest day'),
];
