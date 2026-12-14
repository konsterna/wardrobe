import Image from 'next/image';
import type { Item } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { categoryLabel, formatPrice, optionOr, spareLabel, statusLabel } from '../lib/format';

export type ItemCardProps = { readonly item: Item; readonly messages: Messages };

export const ItemCard = ({ item, messages }: ItemCardProps) => (
  <article className="item-card">
    <header>
      <span className="code">{item.code}</span>
      <span className="status">{statusLabel(item, messages)}</span>
    </header>
    {item.imagePath.kind === 'some' ? (
      <Image
        className="item-image"
        src={item.imagePath.value}
        alt={item.name}
        width={200}
        height={150}
      />
    ) : null}
    <h3>{item.name}</h3>
    <p className="brand">{item.brand}</p>
    <dl>
      <div><dt>{messages.items.category}</dt><dd>{categoryLabel(item, messages)}</dd></div>
      <div><dt>{messages.items.color}</dt><dd>{item.color}</dd></div>
      <div><dt>{messages.items.size}</dt><dd>{item.size}</dd></div>
      <div><dt>{messages.items.serial}</dt><dd>{optionOr(item.serial, messages.items.none)}</dd></div>
      <div><dt>{messages.items.price}</dt><dd>{formatPrice(item, messages.items.none)}</dd></div>
      <div><dt>{messages.items.spareButtons}</dt><dd>{spareLabel(item.spareButtons, messages)}</dd></div>
    </dl>
    {item.notes.kind === 'some' ? <p className="notes">{item.notes.value}</p> : null}
    {item.productUrl.kind === 'some' ? (
      <p><a href={item.productUrl.value} rel="noreferrer" target="_blank">{messages.items.product}</a></p>
    ) : null}
  </article>
);
