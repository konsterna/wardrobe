import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { siteConfig } from '../config/site';
import { getMessages } from '../i18n/i18n';
import { loadWardrobe } from '../lib/load-wardrobe';
import { groupOutfitsBySeason, resolveOutfit } from '../domain/wardrobe';
import { OutfitBrowser } from '../components/OutfitBrowser';

const HomePage = () => {
  const messages = getMessages(siteConfig.locale);
  const data = loadWardrobe();
  const groups = groupOutfitsBySeason(data.outfits).map((group) => ({
    season: group.season,
    outfits: group.outfits.map((outfit) => {
      const resolved = resolveOutfit(data.items, outfit);
      return {
        weekday: resolved.weekday,
        purpose: resolved.purpose,
        items: resolved.items,
        note: resolved.note.kind === 'some' ? resolved.note.value : null,
      };
    }),
  }));
  return (
    <Stack spacing={2}>
      <div>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
          {messages.outfits.title}
        </Typography>
        <Typography color="text.secondary">{messages.outfits.subtitle}</Typography>
      </div>
      <OutfitBrowser messages={messages} groups={groups} />
    </Stack>
  );
};

export default HomePage;
