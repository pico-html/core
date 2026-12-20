import type { DOMTemplate } from '../dom-template.ts';

/**
 * Returns `true` when the value is a `DOMTemplate` (a function generating a `Node`).
 *
 * @param value The value to check.
 * @returns `true` when the value is a `DOMTemplate`.
 */
export function isDOMTemplate(value: unknown): value is DOMTemplate {
  return typeof value === 'function';
}
