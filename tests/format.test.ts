import { describe, expect, it } from 'vitest';
import { none, some } from '@/domain/result';
import { categoryLabel, formatPrice, optionOr, spareLabel, statusLabel } from '@/lib/format';
import { getMessages } from '@/i18n/i18n';
import { sampleItems } from '@/data/sample';
import type { Item } from '@/domain/types';

const messages = getMessages('en');
const base = sampleItems[0];
if (base === undefined) {
  throw new Error('sample must not be empty');
}
const withItem = (patch: Partial<Item>): Item => ({ ...base, ...patch });

describe('format helpers', () => {
  it('labels every status', () => {
    expect(statusLabel(withItem({ status: { kind: 'owned' } }), messages)).toBe('Owned');
    expect(statusLabel(withItem({ status: { kind: 'ordered' } }), messages)).toBe('Ordered');
    expect(statusLabel(withItem({ status: { kind: 'considering' } }), messages)).toBe('Considering');
    expect(statusLabel(withItem({ status: { kind: 'candidate' } }), messages)).toBe('Candidate');
  });

  it('labels every category', () => {
    expect(categoryLabel(withItem({ category: 'outerwear' }), messages)).toBe('Outerwear');
    expect(categoryLabel(withItem({ category: 'tops' }), messages)).toBe('Tops');
    expect(categoryLabel(withItem({ category: 'bottoms' }), messages)).toBe('Bottoms');
    expect(categoryLabel(withItem({ category: 'footwear' }), messages)).toBe('Footwear');
    expect(categoryLabel(withItem({ category: 'accessories' }), messages)).toBe('Accessories');
  });

  it('labels spare-button variants', () => {
    expect(spareLabel({ kind: 'included', count: 3 }, messages)).toBe('Included (3)');
    expect(spareLabel({ kind: 'not-included' }, messages)).toBe('Not included');
    expect(spareLabel({ kind: 'unknown' }, messages)).toBe('Unknown');
  });

  it('formats prices and options', () => {
    expect(formatPrice(withItem({ price: some({ amount: 42, currency: 'EUR' }) }), '-')).toBe('EUR 42');
    expect(formatPrice(withItem({ price: none }), '-')).toBe('-');
    expect(optionOr(some('x'), '-')).toBe('x');
    expect(optionOr(none, '-')).toBe('-');
  });
});
