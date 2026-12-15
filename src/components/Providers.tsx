'use client';

import type { ReactNode } from 'react';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../theme';

export type ProvidersProps = { readonly children: ReactNode };

/**
 * Client boundary for MUI: the App Router emotion cache provider
 * (so the static export ships the critical styles) and the theme
 * with system-preference color schemes (ADR 0030).
 */
export const Providers = ({ children }: ProvidersProps) => (
  <AppRouterCacheProvider>
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline />
      {children}
    </ThemeProvider>
  </AppRouterCacheProvider>
);
