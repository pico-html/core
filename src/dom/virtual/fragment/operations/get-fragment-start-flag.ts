import type { Fragment } from '../fragment.ts';

/**
 * Returns the start flag of a `Fragment` (`<data>:start`).
 */
export function getFragmentStartFlag(fragment: Fragment): string {
  return `${fragment.data}:start`;
}
