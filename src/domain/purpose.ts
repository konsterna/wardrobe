import { err, ok, type Result } from './result';
import type { Purpose } from './types';

export type PurposeError = { readonly kind: 'empty-purpose' };

const isPurpose = (raw: string): raw is Purpose => raw.trim() !== '';

/** A purpose is any non-empty label; surrounding whitespace is trimmed. */
export const parsePurpose = (raw: string): Result<Purpose, PurposeError> => {
  const trimmed = raw.trim();
  return isPurpose(trimmed) ? ok(trimmed) : err({ kind: 'empty-purpose' });
};
