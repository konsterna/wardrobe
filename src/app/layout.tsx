import type { ReactNode } from 'react';
import Link from 'next/link';
import { siteConfig } from '../config/site';
import { getMessages } from '../i18n/i18n';
import './globals.css';

export const metadata = { title: 'Wardrobe', description: 'Weekday outfits and item register.' };

const RootLayout = ({ children }: { readonly children: ReactNode }) => {
  const messages = getMessages(siteConfig.locale);
  return (
    <html lang={siteConfig.locale}>
      <body>
        <header className="site-header">
          <Link href="/" className="brand-link">
            {messages.siteTitle}
          </Link>
          <nav aria-label={messages.siteTitle}>
            <Link href="/">{messages.nav.outfits}</Link>
            <Link href="/items/">{messages.nav.items}</Link>
            <Link href="/search/">{messages.nav.search}</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
};

export default RootLayout;
