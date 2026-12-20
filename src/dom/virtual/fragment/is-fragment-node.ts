import { Fragment } from './fragment.ts';

/**
 * Returns `true` if `node` is a `Fragment`.
 */
export function isFragmentNode(node: Node): node is Fragment {
  return node instanceof Fragment;
}
