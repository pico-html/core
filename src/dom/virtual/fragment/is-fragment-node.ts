import { Fragment } from './fragment.ts';

export function isFragmentNode(node: Node): node is Fragment {
  return node instanceof Fragment;
}
