'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select, { type SelectChangeEvent } from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import type { Item, ItemCategory } from '../domain/types';
import type { Messages } from '../i18n/messages';
import {
  filterItems,
  ITEM_CATEGORIES,
  ITEM_STATUSES,
  type CategoryFilter,
  type StatusFilter,
} from '../lib/filter-items';
import { categoryName, statusKindName } from '../lib/format';
import { ItemList } from './ItemList';

export type ItemBrowserProps = {
  readonly messages: Messages;
  readonly items: readonly Item[];
};

type CategoryChipProps = {
  readonly value: CategoryFilter;
  readonly label: string;
  readonly selected: CategoryFilter;
  readonly onPick: (value: CategoryFilter) => void;
};

const CategoryChip = ({ value, label, selected, onPick }: CategoryChipProps) => (
  <Chip
    label={label}
    clickable
    color={selected === value ? 'primary' : 'default'}
    variant={selected === value ? 'filled' : 'outlined'}
    onClick={() => {
      onPick(value);
    }}
  />
);

/**
 * The items page body (ADR 0031): the former code-search page is
 * integrated here as a search field plus category chips and a
 * status select, all filtering through the pure `filterItems`.
 */
export const ItemBrowser = ({ messages, items }: ItemBrowserProps) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const results = filterItems(items, { query, category, status });

  const onStatusChange = (event: SelectChangeEvent<StatusFilter>) => {
    setStatus(event.target.value);
  };

  return (
    <Stack spacing={2}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ alignItems: { sm: 'flex-start' } }}
      >
        <TextField
          label={messages.items.searchLabel}
          placeholder={messages.items.searchPlaceholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
          }}
          type="search"
          sx={{ flexGrow: 1, width: '100%' }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <FormControl sx={{ minWidth: 180, width: { xs: '100%', sm: 'auto' } }}>
          <InputLabel id="item-status-filter-label">{messages.items.status}</InputLabel>
          <Select<StatusFilter>
            labelId="item-status-filter-label"
            label={messages.items.status}
            value={status}
            onChange={onStatusChange}
          >
            <MenuItem value="all">{messages.items.allStatuses}</MenuItem>
            {ITEM_STATUSES.map((kind) => (
              <MenuItem key={kind} value={kind}>
                {statusKindName(kind, messages)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: 'wrap' }}>
        <CategoryChip
          value="all"
          label={messages.items.allCategories}
          selected={category}
          onPick={setCategory}
        />
        {ITEM_CATEGORIES.map((c: ItemCategory) => (
          <CategoryChip
            key={c}
            value={c}
            label={categoryName(c, messages)}
            selected={category}
            onPick={setCategory}
          />
        ))}
      </Stack>
      <Typography variant="body2" color="text.secondary">
        {String(results.length)} {messages.items.resultCount}
      </Typography>
      {results.length === 0 ? (
        <Box sx={{ py: 6, textAlign: 'center' }}>
          <Typography color="text.secondary">{messages.items.noResults}</Typography>
        </Box>
      ) : (
        <ItemList items={results} messages={messages} />
      )}
    </Stack>
  );
};
