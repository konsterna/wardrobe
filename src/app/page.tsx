import { siteConfig } from '../config/site';
import { getMessages } from '../i18n/i18n';
import { loadWardrobe } from '../lib/load-wardrobe';
import { groupOutfitsBySeason, resolveOutfit } from '../domain/wardrobe';
import { OutfitGroups } from '../components/OutfitGroups';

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
    <div>
      <h1>{messages.outfits.title}</h1>
      <p>{messages.outfits.subtitle}</p>
      <OutfitGroups messages={messages} groups={groups} />
    </div>
  );
};

export default HomePage;
