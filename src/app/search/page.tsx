import { siteConfig } from '../../config/site';
import { getMessages } from '../../i18n/i18n';
import { loadWardrobe } from '../../lib/load-wardrobe';
import { CodeSearch } from '../../components/CodeSearch';

const SearchPage = () => {
  const messages = getMessages(siteConfig.locale);
  const data = loadWardrobe();
  return (
    <div>
      <h1>{messages.search.title}</h1>
      <p>{messages.search.subtitle}</p>
      <CodeSearch messages={messages} items={data.items} />
    </div>
  );
};

export default SearchPage;
