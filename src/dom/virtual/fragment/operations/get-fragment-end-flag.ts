import type { Fragment } from '../fragment.ts';

/**
 * Returns the end flag of a `Fragment` (`<data>:end`).
 */
export function getFragmentEndFlag(fragment: Fragment): string {
  return `${fragment.data}:end`;
}
