import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ItemCard } from '@/components/ItemCard';
import { ItemList } from '@/components/ItemList';
import { none, some } from '@/domain/result';
import type { Item } from '@/domain/types';
import { getMessages } from '@/i18n/i18n';
import { sampleItems } from '@/data/sample';

const messages = getMessages('en');
const base = sampleItems[0];
if (base === undefined) {
  throw new Error('sample must not be empty');
}
const second = sampleItems[1];
if (second === undefined) {
  throw new Error('sample must have at least two items');
}
const withItem = (patch: Partial<Item>): Item => ({ ...base, ...patch });

const renderCard = (item: Item): string =>
  renderToStaticMarkup(createElement(ItemCard, { item, messages }));

const imageSource = (html: string): string | null => {
  const match = /<img[^>]*\ssrc="([^"]*)"/u.exec(html);
  return match?.[1] ?? null;
};

describe('ItemCard item image (ADR 0023)', () => {
  it('renders an img whose src references the image path and whose alt is the item name', () => {
    const html = renderCard(withItem({ imagePath: some('/images/items/MSOT7301.jpg') }));
    const src = imageSource(html);
    expect(src).not.toBeNull();
    if (src !== null) {
      expect(decodeURIComponent(src)).toContain('/images/items/MSOT7301.jpg');
    }
    expect(html).toContain('alt="Wool Overcoat"');
  });

  it('renders no img when the item has no image path', () => {
    const html = renderCard(withItem({ imagePath: none }));
    expect(html).not.toContain('<img');
  });

  it('renders a monotone SVG placeholder when the item has no image path (ADR 0032)', () => {
    const html = renderCard(withItem({ imagePath: none }));
    expect(html).toContain('data-testid="item-placeholder"');
    expect(html).toContain('<svg');
  });

  it('renders no placeholder when the item has an image', () => {
    const html = renderCard(withItem({ imagePath: some('/images/items/MSOT7301.jpg') }));
    expect(html).not.toContain('data-testid="item-placeholder"');
  });

  it('renders images in a list only for items that have one', () => {
    const imaged = withItem({ imagePath: some('/images/items/MSOT7301.jpg') });
    const plain: Item = { ...second, imagePath: none };
    const html = renderToStaticMarkup(
      createElement(ItemList, { items: [imaged, plain], messages }),
    );
    expect(html.match(/<img/gu) ?? []).toHaveLength(1);
  });
});
