import type { Purpose, Season, Weekday } from '../domain/types';
import { SEASONS, WEEKDAYS } from '../domain/types';

/**
 * Minimal structural view of the season-grouped outfits that the
 * home-page selection model needs: season, weekday, and purpose.
 * The resolved outfit groups satisfy this shape.
 */
export type OutfitRef = {
  readonly weekday: Weekday;
  readonly purpose: Purpose;
};

export type SeasonGroupRef = {
  readonly season: Season;
  readonly outfits: readonly OutfitRef[];
};

export type OutfitSelection = {
  readonly season: Season;
  readonly weekday: Weekday;
  readonly purpose: Purpose;
};

const outfitsOf = (
  groups: readonly SeasonGroupRef[],
  season: Season,
): readonly OutfitRef[] => groups.find((group) => group.season === season)?.outfits ?? [];

/** Seasons that have at least one outfit, in calendar order. */
export const availableSeasons = (groups: readonly SeasonGroupRef[]): readonly Season[] =>
  SEASONS.filter((season) => outfitsOf(groups, season).length > 0);

/** Weekdays that have at least one outfit in the season, Monday first. */
export const availableWeekdays = (
  groups: readonly SeasonGroupRef[],
  season: Season,
): readonly Weekday[] => {
  const outfits = outfitsOf(groups, season);
  return WEEKDAYS.filter((weekday) => outfits.some((outfit) => outfit.weekday === weekday));
};

/** Purposes registered for the season and weekday, in first-seen order. */
export const availablePurposes = (
  groups: readonly SeasonGroupRef[],
  season: Season,
  weekday: Weekday,
): readonly Purpose[] =>
  outfitsOf(groups, season)
    .filter((outfit) => outfit.weekday === weekday)
    .reduce<readonly Purpose[]>(
      (seen, outfit) => (seen.includes(outfit.purpose) ? seen : [...seen, outfit.purpose]),
      [],
    );

/**
 * The deterministic default selection: the first season in calendar
 * order that has outfits, that season's first weekday (Monday first),
 * and that weekday's first purpose. Undefined when there are no outfits.
 */
export const defaultSelection = (
  groups: readonly SeasonGroupRef[],
): OutfitSelection | undefined => {
  const season = availableSeasons(groups)[0];
  if (season === undefined) {
    return undefined;
  }
  const weekday = availableWeekdays(groups, season)[0];
  if (weekday === undefined) {
    return undefined;
  }
  const purpose = availablePurposes(groups, season, weekday)[0];
  if (purpose === undefined) {
    return undefined;
  }
  return { season, weekday, purpose };
};

/**
 * Repairs a selection whose season, weekday, or purpose is no longer
 * available (for example after the season changes), falling back to
 * the first available value at each level. Undefined when there are
 * no outfits.
 */
export const clampSelection = (
  groups: readonly SeasonGroupRef[],
  selection: OutfitSelection,
): OutfitSelection | undefined => {
  const seasons = availableSeasons(groups);
  const season = seasons.includes(selection.season) ? selection.season : seasons[0];
  if (season === undefined) {
    return undefined;
  }
  const weekdays = availableWeekdays(groups, season);
  const weekday = weekdays.includes(selection.weekday) ? selection.weekday : weekdays[0];
  if (weekday === undefined) {
    return undefined;
  }
  const purposes = availablePurposes(groups, season, weekday);
  const purpose = purposes.includes(selection.purpose) ? selection.purpose : purposes[0];
  if (purpose === undefined) {
    return undefined;
  }
  return { season, weekday, purpose };
};
