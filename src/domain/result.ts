export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E };

export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

export const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

export type Option<T> = { readonly kind: 'some'; readonly value: T } | { readonly kind: 'none' };

export const some = <T>(value: T): Option<T> => ({ kind: 'some', value });

export const none: Option<never> = { kind: 'none' };

export const assertNever = (x: never): never => {
  throw new Error(`Unexpected value: ${String(x)}`);
};
