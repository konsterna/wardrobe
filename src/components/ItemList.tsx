import Box from '@mui/material/Box';
import type { Item } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { ItemCard } from './ItemCard';

export type ItemListProps = { readonly items: readonly Item[]; readonly messages: Messages };

/**
 * Responsive card grid: two columns on phones, three on small
 * screens, four on desktop (ADR 0030). Cards stretch to the row
 * height so a row of cards aligns.
 */
export const ItemList = ({ items, messages }: ItemListProps) => (
  <Box
    sx={{
      display: 'grid',
      gap: 2,
      gridTemplateColumns: {
        xs: 'repeat(2, minmax(0, 1fr))',
        sm: 'repeat(3, minmax(0, 1fr))',
        lg: 'repeat(4, minmax(0, 1fr))',
      },
      alignItems: 'stretch',
    }}
  >
    {items.map((item) => (
      <ItemCard key={item.code} item={item} messages={messages} />
    ))}
  </Box>
);
