import { err, ok, type Result } from './result';
import type { ManagementCode } from './types';

export type CodeError =
  | { readonly kind: 'bad-format'; readonly raw: string }
  | { readonly kind: 'unknown-type-code'; readonly segment: string };

const TYPE_CODES: readonly string[] = ['OT', 'TP', 'BT', 'FT', 'AC'];
const CODE_PATTERN = /^[A-Z]{4}[0-9]{4}$/;

const isManagementCode = (raw: string): raw is ManagementCode =>
  CODE_PATTERN.test(raw) && TYPE_CODES.includes(raw.slice(2, 4));

export const parseManagementCode = (raw: string): Result<ManagementCode, CodeError> => {
  if (isManagementCode(raw)) {
    return ok(raw);
  }
  if (!CODE_PATTERN.test(raw)) {
    return err({ kind: 'bad-format', raw });
  }
  return err({ kind: 'unknown-type-code', segment: raw.slice(2, 4) });
};
