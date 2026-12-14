import type { Locale } from '../i18n/i18n';

export type SiteConfig = {
  readonly locale: Locale;
};

export const siteConfig: SiteConfig = { locale: 'en' };
