import { siteConfig } from '../../config/site';
import { getMessages } from '../../i18n/i18n';
import { loadWardrobe } from '../../lib/load-wardrobe';
import { ItemList } from '../../components/ItemList';

const ItemsPage = () => {
  const messages = getMessages(siteConfig.locale);
  const data = loadWardrobe();
  return (
    <div>
      <h1>{messages.items.title}</h1>
      <p>{messages.items.subtitle}</p>
      <ItemList items={data.items} messages={messages} />
    </div>
  );
};

export default ItemsPage;
