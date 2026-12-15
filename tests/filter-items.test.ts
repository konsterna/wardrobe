import { describe, expect, it } from 'vitest';
import { sampleItems } from '@/data/sample';
import { filterItems, type ItemFilter } from '@/lib/filter-items';

const noFilter: ItemFilter = { query: '', category: 'all', status: 'all' };
const codes = (filter: ItemFilter): readonly string[] =>
  filterItems(sampleItems, filter).map((item) => item.code);

describe('filterItems', () => {
  it('returns every item when nothing is filtered', () => {
    expect(filterItems(sampleItems, noFilter)).toHaveLength(sampleItems.length);
  });

  it('matches the query against name, brand, and code, case-insensitively', () => {
    expect(codes({ ...noFilter, query: 'overcoat' })).toEqual(['MSOT7301', 'MSOT7302']);
    expect(codes({ ...noFilter, query: 'MERIDIAN' })).toEqual(['MSOT7301', 'MSOT7302']);
    expect(codes({ ...noFilter, query: '7301' })).toEqual(['MSOT7301']);
  });

  it('filters by category alone', () => {
    expect(codes({ ...noFilter, category: 'footwear' })).toEqual(['HFFT4201', 'STFT4301']);
    expect(codes({ ...noFilter, category: 'tops' })).toEqual(['RBTP2201', 'ASTS1001']);
  });

  it('filters by status alone', () => {
    expect(codes({ ...noFilter, status: 'ordered' })).toEqual(['STFT4301']);
    expect(codes({ ...noFilter, status: 'candidate' })).toEqual(['ASTS1001']);
    expect(codes({ ...noFilter, status: 'considering' })).toEqual(['LNAC5201']);
  });

  it('combines query, category, and status', () => {
    expect(codes({ query: 'wool', category: 'accessories', status: 'all' })).toEqual(['KCAC5101']);
    expect(codes({ query: '', category: 'footwear', status: 'ordered' })).toEqual(['STFT4301']);
    expect(codes({ query: 'sneakers', category: 'footwear', status: 'ordered' })).toEqual([
      'STFT4301',
    ]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterItems(sampleItems, { ...noFilter, query: 'no-such-thing' })).toEqual([]);
    expect(filterItems(sampleItems, { query: '', category: 'footwear', status: 'candidate' }))
      .toEqual([]);
    expect(filterItems(sampleItems, { query: 'overcoat', category: 'tops', status: 'all' }))
      .toEqual([]);
  });
});
