'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppBar from '@mui/material/AppBar';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import ViewModuleIcon from '@mui/icons-material/ViewModule';
import type { Messages } from '../i18n/messages';

export type SiteShellProps = { readonly messages: Messages; readonly children: ReactNode };

const OUTFITS_PATH = '/';
const ITEMS_PATH = '/items/';

/**
 * App frame (ADR 0030): a top app bar with inline navigation on
 * medium screens and up, and a bottom navigation bar on small
 * screens. The active section follows the current pathname.
 */
export const SiteShell = ({ messages, children }: SiteShellProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const onItems = pathname.startsWith(ITEMS_PATH);
  const navValue = onItems ? ITEMS_PATH : OUTFITS_PATH;
  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          color: 'text.primary',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: 2 }}>
          <Typography
            variant="h6"
            component={Link}
            href={OUTFITS_PATH}
            sx={{ fontWeight: 700, color: 'inherit', textDecoration: 'none', flexGrow: 1 }}
          >
            {messages.siteTitle}
          </Typography>
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
            <Button
              component={Link}
              href={OUTFITS_PATH}
              sx={{
                borderRadius: 999,
                px: 2,
                bgcolor: onItems ? 'transparent' : 'action.selected',
                fontWeight: onItems ? 400 : 600,
              }}
            >
              {messages.nav.outfits}
            </Button>
            <Button
              component={Link}
              href={ITEMS_PATH}
              sx={{
                borderRadius: 999,
                px: 2,
                bgcolor: onItems ? 'action.selected' : 'transparent',
                fontWeight: onItems ? 600 : 400,
              }}
            >
              {messages.nav.items}
            </Button>
          </Box>
        </Toolbar>
      </AppBar>
      <Container
        maxWidth="lg"
        component="main"
        sx={{ py: 3, pb: { xs: 10, md: 3 } }}
      >
        {children}
      </Container>
      <Paper
        elevation={0}
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          display: { md: 'none' },
          borderTop: 1,
          borderColor: 'divider',
          zIndex: (t) => t.zIndex.appBar,
        }}
      >
        <BottomNavigation
          value={navValue}
          onChange={(_, value: string) => {
            router.push(value);
          }}
          sx={{ bgcolor: 'background.paper' }}
        >
          <BottomNavigationAction
            value={OUTFITS_PATH}
            label={messages.nav.outfits}
            icon={<CheckroomIcon />}
          />
          <BottomNavigationAction
            value={ITEMS_PATH}
            label={messages.nav.items}
            icon={<ViewModuleIcon />}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
};
