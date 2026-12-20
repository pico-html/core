import type { Fragment } from '../fragment.ts';

export function getFragmentEndFlag(fragment: Fragment): string {
  return `${fragment.data}:end`;
}
