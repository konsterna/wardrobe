import { siteConfig } from '../config/site';
import { getMessages } from '../i18n/i18n';
import { loadWardrobe } from '../lib/load-wardrobe';
import { resolveOutfit } from '../domain/wardrobe';
import { WeekdayOutfits } from '../components/WeekdayOutfits';

const HomePage = () => {
  const messages = getMessages(siteConfig.locale);
  const data = loadWardrobe();
  const outfits = data.outfits.map((outfit) => {
    const resolved = resolveOutfit(data.items, outfit);
    return {
      weekday: resolved.weekday,
      items: resolved.items,
      note: resolved.note.kind === 'some' ? resolved.note.value : null,
    };
  });
  return (
    <div>
      <h1>{messages.outfits.title}</h1>
      <p>{messages.outfits.subtitle}</p>
      <WeekdayOutfits messages={messages} outfits={outfits} />
    </div>
  );
};

export default HomePage;
