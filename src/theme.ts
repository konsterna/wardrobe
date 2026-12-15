import { createTheme } from '@mui/material/styles';

/**
 * Material Design 3 (Material You) visual language mapped onto MUI
 * palette roles (ADR 0030). Tonal surface containers, large radii,
 * and outline-variant dividers carry the design; shadows stay flat.
 * The font stack is the system stack so CJK locales render with the
 * platform's own fonts - no bundled webfonts.
 */
const fontStack = [
  'system-ui',
  '-apple-system',
  '"Segoe UI"',
  'Roboto',
  '"Helvetica Neue"',
  'Arial',
  '"Hiragino Kaku Gothic ProN"',
  '"Hiragino Sans"',
  '"Noto Sans CJK JP"',
  '"Yu Gothic UI"',
  '"Microsoft YaHei"',
  '"Malgun Gothic"',
  'sans-serif',
].join(',');

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-color-scheme' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#6750A4', contrastText: '#FFFFFF' },
        secondary: { main: '#625B71', contrastText: '#FFFFFF' },
        background: { default: '#FEF7FF', paper: '#F3EDF7' },
        text: { primary: '#1D1B20', secondary: '#49454F' },
        divider: '#CAC4D0',
      },
    },
    dark: {
      palette: {
        primary: { main: '#D0BCFF', contrastText: '#381E72' },
        secondary: { main: '#CCC2DC', contrastText: '#332D41' },
        background: { default: '#141218', paper: '#211F26' },
        text: { primary: '#E6E0E9', secondary: '#CAC4D0' },
        divider: '#49454F',
      },
    },
  },
  shape: { borderRadius: 16 },
  spacing: 8,
  typography: { fontFamily: fontStack },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 20 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: { textTransform: 'none' },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { textTransform: 'none' },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: { minWidth: 0 },
      },
    },
  },
});
