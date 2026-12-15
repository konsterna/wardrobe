'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import type { Item, Purpose, Season, Weekday } from '../domain/types';
import type { Messages } from '../i18n/messages';
import {
  availablePurposes,
  availableSeasons,
  availableWeekdays,
  clampSelection,
  defaultSelection,
  type OutfitSelection,
} from '../lib/outfit-selection';
import { ItemList } from './ItemList';

export type OutfitView = {
  readonly weekday: Weekday;
  readonly purpose: Purpose;
  readonly items: readonly Item[];
  readonly note: string | null;
};

export type SeasonOutfitsView = {
  readonly season: Season;
  readonly outfits: readonly OutfitView[];
};

export type OutfitBrowserProps = {
  readonly messages: Messages;
  readonly groups: readonly SeasonOutfitsView[];
};

const isSeasonValue = (value: unknown, seasons: readonly Season[]): value is Season =>
  typeof value === 'string' && seasons.some((season) => season === value);

const isPurposeValue = (value: unknown, purposes: readonly Purpose[]): value is Purpose =>
  typeof value === 'string' && purposes.some((purpose) => purpose === value);

/**
 * The home page body (ADR 0031): season as an exclusive segmented
 * control, weekday as tabs, and purpose as a segmented control for
 * the selected weekday. When a weekday has exactly one purpose it
 * is shown as a heading label instead of a control. Selection is
 * client state over the pure selection model in `outfit-selection`.
 */
export const OutfitBrowser = ({ messages, groups }: OutfitBrowserProps) => {
  const [selection, setSelection] = useState<OutfitSelection | undefined>(() =>
    defaultSelection(groups),
  );
  const current = selection === undefined ? undefined : clampSelection(groups, selection);

  if (current === undefined) {
    return <Typography color="text.secondary">{messages.outfits.empty}</Typography>;
  }

  const seasons = availableSeasons(groups);
  const weekdays = availableWeekdays(groups, current.season);
  const purposes = availablePurposes(groups, current.season, current.weekday);
  const selected = groups
    .find((group) => group.season === current.season)
    ?.outfits.find(
      (outfit) => outfit.weekday === current.weekday && outfit.purpose === current.purpose,
    );

  const apply = (next: OutfitSelection) => {
    const clamped = clampSelection(groups, next);
    if (clamped !== undefined) {
      setSelection(clamped);
    }
  };

  const onSeasonChange = (_event: unknown, value: unknown) => {
    if (isSeasonValue(value, seasons)) {
      apply({ ...current, season: value });
    }
  };

  const onWeekdayChange = (_event: unknown, value: unknown) => {
    if (typeof value === 'number') {
      const weekday = weekdays[value];
      if (weekday !== undefined) {
        apply({ ...current, weekday });
      }
    }
  };

  const onPurposeChange = (_event: unknown, value: unknown) => {
    if (isPurposeValue(value, purposes)) {
      apply({ ...current, purpose: value });
    }
  };

  return (
    <Stack spacing={2}>
      <Box sx={{ overflowX: 'auto' }}>
        <ToggleButtonGroup
          value={current.season}
          exclusive
          onChange={onSeasonChange}
          aria-label={messages.outfits.title}
          size="small"
        >
          {seasons.map((season) => (
            <ToggleButton key={season} value={season}>
              {messages.seasons[season]}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </Box>
      <Tabs
        value={weekdays.indexOf(current.weekday)}
        onChange={onWeekdayChange}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        aria-label={messages.outfits.title}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        {weekdays.map((weekday) => (
          <Tab key={weekday} label={messages.weekdays[weekday]} />
        ))}
      </Tabs>
      {purposes.length > 1 ? (
        <Box sx={{ overflowX: 'auto' }}>
          <ToggleButtonGroup
            value={current.purpose}
            exclusive
            onChange={onPurposeChange}
            aria-label={messages.outfits.noteLabel}
            size="small"
          >
            {purposes.map((purpose) => (
              <ToggleButton key={purpose} value={purpose}>
                {purpose}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>
      ) : (
        <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 600 }}>
          {current.purpose}
        </Typography>
      )}
      {selected === undefined || selected.items.length === 0 ? (
        <Typography color="text.secondary">{messages.outfits.empty}</Typography>
      ) : (
        <Stack spacing={2}>
          {selected.note === null ? null : (
            <Typography variant="body2" color="text.secondary">
              {messages.outfits.noteLabel}: {selected.note}
            </Typography>
          )}
          <ItemList items={selected.items} messages={messages} />
        </Stack>
      )}
    </Stack>
  );
};
