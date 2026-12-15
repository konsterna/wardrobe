import Image from 'next/image';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import MuiLink from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import type { Item } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { categoryLabel, formatPrice, optionOr, spareLabel, statusLabel } from '../lib/format';
import { ItemImagePlaceholder } from './ItemImagePlaceholder';

export type ItemCardProps = { readonly item: Item; readonly messages: Messages };

type MetaPairProps = { readonly label: string; readonly value: string };

const MetaPair = ({ label, value }: MetaPairProps) => (
  <Box>
    <Typography variant="caption" color="text.secondary" component="div">
      {label}
    </Typography>
    <Typography variant="body2">{value}</Typography>
  </Box>
);

/**
 * The single funnel for item display (ADR 0023). Material Design 3
 * card: tonal surface, outline-variant border, fixed 4:3 media area
 * (image or the SVG placeholder, ADR 0032), and a uniform meta grid
 * so cards in a row align vertically and stretch to equal height.
 */
export const ItemCard = ({ item, messages }: ItemCardProps) => (
  <Card
    variant="outlined"
    sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}
  >
    <Box sx={{ position: 'relative', aspectRatio: '4 / 3', flexShrink: 0, bgcolor: 'action.hover' }}>
      {item.imagePath.kind === 'some' ? (
        <Image
          src={item.imagePath.value}
          alt={item.name}
          fill
          sizes="(max-width: 600px) 50vw, (max-width: 1200px) 33vw, 25vw"
          style={{ objectFit: 'cover' }}
        />
      ) : (
        <ItemImagePlaceholder />
      )}
    </Box>
    <CardContent
      sx={{ display: 'flex', flexDirection: 'column', gap: 1, flexGrow: 1, '&:last-child': { pb: 2 } }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
        <Typography
          variant="body2"
          component="span"
          sx={{ fontFamily: 'ui-monospace, monospace', fontWeight: 700 }}
        >
          {item.code}
        </Typography>
        <Chip label={statusLabel(item, messages)} size="small" variant="outlined" />
      </Stack>
      <Typography variant="subtitle1" component="h3" sx={{ fontWeight: 600, lineHeight: 1.3 }}>
        {item.name}
      </Typography>
      <Typography variant="body2" color="text.secondary">
        {item.brand}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 1,
          mt: 0.5,
        }}
      >
        <MetaPair label={messages.items.category} value={categoryLabel(item, messages)} />
        <MetaPair label={messages.items.color} value={item.color} />
        <MetaPair label={messages.items.size} value={item.size} />
        <MetaPair
          label={messages.items.serial}
          value={optionOr(item.serial, messages.items.none)}
        />
        <MetaPair
          label={messages.items.price}
          value={formatPrice(item, messages.items.none)}
        />
        <MetaPair
          label={messages.items.spareButtons}
          value={spareLabel(item.spareButtons, messages)}
        />
      </Box>
      {item.notes.kind === 'some' ? (
        <Typography variant="body2">{item.notes.value}</Typography>
      ) : null}
      {item.productUrl.kind === 'some' ? (
        <Box sx={{ mt: 'auto', pt: 1 }}>
          <MuiLink href={item.productUrl.value} target="_blank" rel="noreferrer" variant="body2">
            {messages.items.product}
          </MuiLink>
        </Box>
      ) : null}
    </CardContent>
  </Card>
);
