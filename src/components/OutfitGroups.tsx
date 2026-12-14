import type { Item, Season, Weekday } from '../domain/types';
import type { Messages } from '../i18n/messages';
import { ItemCard } from './ItemCard';

export type OutfitGroupsProps = {
  readonly messages: Messages;
  readonly groups: readonly {
    readonly season: Season;
    readonly outfits: readonly {
      readonly weekday: Weekday;
      readonly purpose: string;
      readonly items: readonly Item[];
      readonly note: string | null;
    }[];
  }[];
};

export const OutfitGroups = ({ messages, groups }: OutfitGroupsProps) => (
  <div>
    {groups.map((group) => (
      <section key={group.season} className="season-group">
        <h2>{messages.seasons[group.season]}</h2>
        {group.outfits.map((outfit) => (
          <article key={`${outfit.weekday}-${outfit.purpose}`} className="outfit">
            <h3>
              {messages.weekdays[outfit.weekday]}{' '}
              <span className="purpose">{outfit.purpose}</span>
            </h3>
            {outfit.items.length === 0 ? (
              <p>{messages.outfits.empty}</p>
            ) : (
              <div>
                {outfit.note === null ? null : (
                  <p className="outfit-note">
                    {messages.outfits.noteLabel}: {outfit.note}
                  </p>
                )}
                <div className="grid">
                  {outfit.items.map((item) => (
                    <ItemCard key={item.code} item={item} messages={messages} />
                  ))}
                </div>
              </div>
            )}
          </article>
        ))}
      </section>
    ))}
  </div>
);
