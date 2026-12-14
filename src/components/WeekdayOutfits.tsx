'use client';

import { useState } from 'react';
import type { Item, Weekday } from '../domain/types';
import { WEEKDAYS } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { ItemCard } from './ItemCard';

export type WeekdayOutfitsProps = {
  readonly messages: Messages;
  readonly outfits: readonly {
    readonly weekday: Weekday;
    readonly items: readonly Item[];
    readonly note: string | null;
  }[];
};

export const WeekdayOutfits = ({ messages, outfits }: WeekdayOutfitsProps) => {
  const [active, setActive] = useState<Weekday>('monday');
  const current = outfits.find((outfit) => outfit.weekday === active);
  return (
    <section>
      <div className="tabs" role="tablist" aria-label={messages.outfits.title}>
        {WEEKDAYS.map((day) => (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={day === active}
            className={day === active ? 'tab active' : 'tab'}
            onClick={() => {
              setActive(day);
            }}
          >
            {messages.weekdays[day]}
          </button>
        ))}
      </div>
      {current === undefined || current.items.length === 0 ? (
        <p>{messages.outfits.empty}</p>
      ) : (
        <div>
          {current.note === null ? null : (
            <p className="outfit-note">
              {messages.outfits.noteLabel}: {current.note}
            </p>
          )}
          <div className="grid">
            {current.items.map((item) => (
              <ItemCard key={item.code} item={item} messages={messages} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
