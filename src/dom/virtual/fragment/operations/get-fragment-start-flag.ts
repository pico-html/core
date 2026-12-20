import type { Fragment } from '../fragment.ts';

export function getFragmentStartFlag(fragment: Fragment): string {
  return `${fragment.data}:start`;
}
