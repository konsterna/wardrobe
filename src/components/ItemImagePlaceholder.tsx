import Box from '@mui/material/Box';

/**
 * Monotone line placeholder shown in the fixed-aspect image area
 * when an item has no registered image (ADR 0032). An inline SVG
 * hanger illustration in the theme's disabled tone: no external
 * asset and no text, so it stays locale-neutral.
 */
export const ItemImagePlaceholder = () => (
  <Box
    data-testid="item-placeholder"
    aria-hidden
    sx={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'text.disabled',
    }}
  >
    <svg
      width="96"
      height="96"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      <path d="M24 6.5a3.4 3.4 0 1 1 3.4 3.4c-1.5 0-3.4 1.2-3.4 3.1v2" />
      <path d="M24 15.8 5.8 26.7a2.5 2.5 0 0 0 1.8 4.6h32.8a2.5 2.5 0 0 0 1.8-4.6L24 15.8Z" />
    </svg>
  </Box>
);
