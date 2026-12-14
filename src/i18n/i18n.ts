import { assertNever } from '../domain/result';
import type { Messages } from './messages';
import { en } from './locales/en';
import { ja } from './locales/ja';
import { zh } from './locales/zh';
import { ko } from './locales/ko';

export type Locale = 'en' | 'ja' | 'zh' | 'ko';

export const LOCALES: readonly Locale[] = ['en', 'ja', 'zh', 'ko'];

export const getMessages = (locale: Locale): Messages => {
  switch (locale) {
    case 'en': return en;
    case 'ja': return ja;
    case 'zh': return zh;
    case 'ko': return ko;
    default: return assertNever(locale);
  }
};
