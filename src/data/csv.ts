import { err, ok, type Result } from '../domain/result';

export type CsvError = { readonly kind: 'unterminated-quote' };

type State = {
  readonly rows: readonly (readonly string[])[];
  readonly row: readonly string[];
  readonly field: string;
  readonly inQuotes: boolean;
  readonly atFieldStart: boolean;
  readonly dirty: boolean;
};

const initial: State = { rows: [], row: [], field: '', inQuotes: false, atFieldStart: true, dirty: false };

const endField = (s: State): State => ({ ...s, row: [...s.row, s.field], field: '', atFieldStart: true });

const endRow = (s: State): State => {
  const withField = endField(s);
  return { ...withField, rows: [...s.rows, withField.row], row: [], dirty: false };
};

const step = (s: State, chars: readonly string[], index: number): Result<State, CsvError> => {
  if (index >= chars.length) {
    if (s.inQuotes) {
      return err({ kind: 'unterminated-quote' });
    }
    return ok(s.dirty || s.row.length > 0 || s.field !== '' ? endRow(s) : s);
  }
  const ch = chars[index] ?? '';
  const next = chars[index + 1];
  if (s.inQuotes) {
    if (ch === '"') {
      return next === '"'
        ? step({ ...s, field: `${s.field}"` }, chars, index + 2)
        : step({ ...s, inQuotes: false }, chars, index + 1);
    }
    return step({ ...s, field: s.field + ch }, chars, index + 1);
  }
  if (ch === '"' && s.atFieldStart) {
    return step({ ...s, inQuotes: true, atFieldStart: false, dirty: true }, chars, index + 1);
  }
  if (ch === ',') {
    return step({ ...endField(s), dirty: true }, chars, index + 1);
  }
  if (ch === '\n') {
    return step(endRow(s), chars, index + 1);
  }
  if (ch === '\r') {
    return step(s, chars, index + 1);
  }
  return step({ ...s, field: s.field + ch, atFieldStart: false, dirty: true }, chars, index + 1);
};

export const parseCsv = (text: string): Result<readonly (readonly string[])[], CsvError> => {
  if (text === '') {
    return ok([]);
  }
  const result = step(initial, Array.from(text), 0);
  return result.ok ? ok(result.value.rows) : result;
};
