import { describe, expect, it } from 'vitest';
import { getMessages } from '@/i18n/i18n';
import { en } from '@/i18n/locales/en';
import { ja } from '@/i18n/locales/ja';
import { zh } from '@/i18n/locales/zh';
import { ko } from '@/i18n/locales/ko';
import { SEASONS, WEEKDAYS } from '@/domain/types';

const keyShape = (value: unknown): unknown => {
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, keyShape(v)]),
    );
  }
  return 'leaf';
};

describe('i18n dictionaries', () => {
  it('every locale has exactly the English key shape', () => {
    const shape = keyShape(en);
    expect(keyShape(ja)).toEqual(shape);
    expect(keyShape(zh)).toEqual(shape);
    expect(keyShape(ko)).toEqual(shape);
  });

  it('getMessages returns the requested locale', () => {
    expect(getMessages('en')).toBe(en);
    expect(getMessages('ja')).toBe(ja);
    expect(getMessages('zh')).toBe(zh);
    expect(getMessages('ko')).toBe(ko);
  });

  it('has a label for every weekday in every locale', () => {
    const locales = [en, ja, zh, ko] as const;
    locales.forEach((messages) => {
      WEEKDAYS.forEach((day) => {
        expect(messages.weekdays[day].length).toBeGreaterThan(0);
      });
    });
  });

  it('has a label for every season in every locale', () => {
    const locales = [en, ja, zh, ko] as const;
    locales.forEach((messages) => {
      SEASONS.forEach((season) => {
        expect(messages.seasons[season].length).toBeGreaterThan(0);
      });
    });
  });
});
