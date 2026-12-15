import { describe, expect, it } from 'vitest';
import { groupOutfitsBySeason } from '@/domain/wardrobe';
import { parsePurpose } from '@/domain/purpose';
import type { Outfit, Purpose, Season, Weekday } from '@/domain/types';
import { none } from '@/domain/result';
import { sampleOutfits } from '@/data/sample';
import {
  availablePurposes,
  availableSeasons,
  availableWeekdays,
  clampSelection,
  defaultSelection,
  type SeasonGroupRef,
} from '@/lib/outfit-selection';

const purpose = (raw: string): Purpose => {
  const parsed = parsePurpose(raw);
  if (!parsed.ok) {
    throw new Error(`Invalid purpose: ${raw}`);
  }
  return parsed.value;
};

const outfit = (season: Season, weekday: Weekday, purposeRaw: string): Outfit => ({
  season,
  weekday,
  purpose: purpose(purposeRaw),
  itemCodes: [],
  note: none,
});

const groups: readonly SeasonGroupRef[] = groupOutfitsBySeason(sampleOutfits);

describe('availableSeasons', () => {
  it('lists seasons present in the data, in calendar order', () => {
    expect(availableSeasons(groups)).toEqual(['winter', 'summer']);
  });

  it('ignores a season group with no outfits', () => {
    const withEmpty: readonly SeasonGroupRef[] = [
      { season: 'spring', outfits: [] },
      { season: 'summer', outfits: [{ weekday: 'sunday', purpose: purpose('hiking') }] },
    ];
    expect(availableSeasons(withEmpty)).toEqual(['summer']);
  });

  it('is empty when there are no outfits at all', () => {
    expect(availableSeasons([])).toEqual([]);
  });
});

describe('availableWeekdays', () => {
  it('lists weekdays Monday-first for the season', () => {
    expect(availableWeekdays(groups, 'winter')).toEqual([
      'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
    ]);
    expect(availableWeekdays(groups, 'summer')).toEqual(['sunday']);
  });

  it('is empty for a season without outfits', () => {
    expect(availableWeekdays(groups, 'spring')).toEqual([]);
  });
});

describe('availablePurposes', () => {
  it('lists the purposes registered for the season and weekday', () => {
    expect(availablePurposes(groups, 'winter', 'saturday')).toEqual(['live']);
    expect(availablePurposes(groups, 'winter', 'monday')).toEqual(['standard']);
    expect(availablePurposes(groups, 'summer', 'sunday')).toEqual(['hiking']);
  });

  it('keeps first-seen order when a weekday has several purposes', () => {
    const multi = groupOutfitsBySeason([
      outfit('winter', 'saturday', 'market'),
      outfit('winter', 'saturday', 'live'),
      outfit('winter', 'saturday', 'market'),
    ]);
    // The duplicate (season, weekday, purpose) row collapses in first-seen order.
    expect(availablePurposes(multi, 'winter', 'saturday')).toEqual(['market', 'live']);
  });
});

describe('defaultSelection', () => {
  it('picks the first season, its first weekday, and its first purpose', () => {
    expect(defaultSelection(groups)).toEqual({
      season: 'winter',
      weekday: 'monday',
      purpose: 'standard',
    });
  });

  it('skips empty seasons when choosing the default', () => {
    const summerOnly = groupOutfitsBySeason([outfit('summer', 'sunday', 'hiking')]);
    expect(defaultSelection(summerOnly)).toEqual({
      season: 'summer',
      weekday: 'sunday',
      purpose: 'hiking',
    });
  });

  it('is undefined when there are no outfits', () => {
    expect(defaultSelection([])).toBeUndefined();
  });
});

describe('clampSelection', () => {
  it('keeps a valid selection unchanged', () => {
    const selection = { season: 'summer', weekday: 'sunday', purpose: purpose('hiking') } as const;
    expect(clampSelection(groups, selection)).toEqual(selection);
  });

  it('falls back to the defaults when the season is gone', () => {
    const stale = { season: 'spring', weekday: 'monday', purpose: purpose('standard') } as const;
    expect(clampSelection(groups, stale)).toEqual({
      season: 'winter',
      weekday: 'monday',
      purpose: 'standard',
    });
  });

  it('clamps the weekday and purpose when the season changes under it', () => {
    const stale = { season: 'summer', weekday: 'monday', purpose: purpose('standard') } as const;
    expect(clampSelection(groups, stale)).toEqual({
      season: 'summer',
      weekday: 'sunday',
      purpose: 'hiking',
    });
  });

  it('clamps only the purpose when season and weekday are still valid', () => {
    const stale = { season: 'winter', weekday: 'saturday', purpose: purpose('hiking') } as const;
    expect(clampSelection(groups, stale)).toEqual({
      season: 'winter',
      weekday: 'saturday',
      purpose: 'live',
    });
  });

  it('is undefined when there are no outfits', () => {
    const selection = { season: 'winter', weekday: 'monday', purpose: purpose('standard') } as const;
    expect(clampSelection([], selection)).toBeUndefined();
  });
});
