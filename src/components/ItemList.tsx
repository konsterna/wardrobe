import type { Item } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { ItemCard } from './ItemCard';

export type ItemListProps = { readonly items: readonly Item[]; readonly messages: Messages };

export const ItemList = ({ items, messages }: ItemListProps) => (
  <div className="grid">
    {items.map((item) => (
      <ItemCard key={item.code} item={item} messages={messages} />
    ))}
  </div>
);
