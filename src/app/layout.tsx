import type { ReactNode } from 'react';
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';
import { siteConfig } from '../config/site';
import { getMessages } from '../i18n/i18n';
import { Providers } from '../components/Providers';
import { SiteShell } from '../components/SiteShell';

export const metadata = { title: 'Wardrobe', description: 'Weekday outfits and item register.' };

const RootLayout = ({ children }: { readonly children: ReactNode }) => {
  const messages = getMessages(siteConfig.locale);
  return (
    <html lang={siteConfig.locale} suppressHydrationWarning>
      <body>
        <InitColorSchemeScript />
        <Providers>
          <SiteShell messages={messages}>{children}</SiteShell>
        </Providers>
      </body>
    </html>
  );
};

export default RootLayout;
