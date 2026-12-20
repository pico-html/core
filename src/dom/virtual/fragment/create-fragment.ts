import { initNode } from '../node/node/init/init-node.ts';
import { Fragment } from './fragment.ts';

/**
 * Creates a `Fragment` node.
 */
export function createFragment(name?: string): Fragment {
  return initNode(new Fragment(name));
}
