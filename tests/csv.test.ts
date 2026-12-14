import { describe, expect, it } from 'vitest';
import { parseCsv } from '@/data/csv';

describe('parseCsv', () => {
  it('parses plain rows', () => {
    const r = parseCsv('a,b,c\n1,2,3\n');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toEqual([
        ['a', 'b', 'c'],
        ['1', '2', '3'],
      ]);
    }
  });

  it('parses quoted fields with commas and doubled quotes', () => {
    const r = parseCsv('name,note\n"Coat, long","say ""hi"""\n');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value[1]).toEqual(['Coat, long', 'say "hi"']);
    }
  });

  it('handles CRLF and embedded newlines in quotes', () => {
    const r = parseCsv('a,b\r\n"x\ny",2\r\n');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toEqual([
        ['a', 'b'],
        ['x\ny', '2'],
      ]);
    }
  });

  it('rejects an unterminated quote', () => {
    const r = parseCsv('a,b\n"open,2\n');
    expect(r.ok).toBe(false);
  });

  it('parses empty input to no rows', () => {
    const r = parseCsv('');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.value).toEqual([]);
    }
  });
});
