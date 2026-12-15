import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { siteConfig } from '../../config/site';
import { getMessages } from '../../i18n/i18n';
import { loadWardrobe } from '../../lib/load-wardrobe';
import { ItemBrowser } from '../../components/ItemBrowser';

const ItemsPage = () => {
  const messages = getMessages(siteConfig.locale);
  const data = loadWardrobe();
  return (
    <Stack spacing={2}>
      <div>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
          {messages.items.title}
        </Typography>
        <Typography color="text.secondary">{messages.items.subtitle}</Typography>
      </div>
      <ItemBrowser items={data.items} messages={messages} />
    </Stack>
  );
};

export default ItemsPage;
