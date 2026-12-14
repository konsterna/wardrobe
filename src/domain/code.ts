import { err, ok, type Result } from './result';
import type { ManagementCode } from './types';

export type CodeError = { readonly kind: 'bad-format'; readonly raw: string };

const CODE_PATTERN = /^[A-Z]{4}[0-9]{4}$/;

const isManagementCode = (raw: string): raw is ManagementCode => CODE_PATTERN.test(raw);

/**
 * Parses a management code by shape only (ADR 0025): 2 brand letters,
 * 2 type letters, 4 digits. Any letters are accepted; which category
 * a type segment implies is the type registry's business
 * (`src/config/code-types.ts`), not the grammar's.
 */
export const parseManagementCode = (raw: string): Result<ManagementCode, CodeError> =>
  isManagementCode(raw) ? ok(raw) : err({ kind: 'bad-format', raw });

/** The 2-letter type segment (characters 3-4) of a management code. */
export const typeLettersOf = (code: ManagementCode): string => code.slice(2, 4);
