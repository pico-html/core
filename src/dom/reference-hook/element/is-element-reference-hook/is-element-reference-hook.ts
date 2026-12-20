import type { ElementReferenceHook } from '../element-reference-hook.ts';

/**
 * Returns `true` when the value is an `ElementReferenceHook` (a function applied to an `Element`).
 *
 * Any function is considered a valid `ElementReferenceHook`.
 *
 * @param value The value to check.
 * @returns `true` when the value is an `ElementReferenceHook`.
 */
export function isElementReferenceHook(value: unknown): value is ElementReferenceHook {
  return typeof value === 'function';
}
