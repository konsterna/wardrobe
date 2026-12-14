'use client';

import { useState } from 'react';
import type { Item } from '../domain/types';
import { searchItems } from '../domain/wardrobe';
import type { Messages } from '../i18n/messages';
import { ItemCard } from './ItemCard';

export type CodeSearchProps = {
  readonly messages: Messages;
  readonly items: readonly Item[];
};

export const CodeSearch = ({ messages, items }: CodeSearchProps) => {
  const [query, setQuery] = useState('');
  const results = searchItems(items, query);
  return (
    <section>
      <label className="search-box">
        <span>{messages.search.title}</span>
        <input
          type="search"
          value={query}
          placeholder={messages.search.placeholder}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
        />
      </label>
      <p>
        {String(results.length)} {messages.search.resultCount}
      </p>
      {results.length === 0 ? (
        <p>{messages.search.noResults}</p>
      ) : (
        <div className="grid">
          {results.map((item) => (
            <ItemCard key={item.code} item={item} messages={messages} />
          ))}
        </div>
      )}
    </section>
  );
};
