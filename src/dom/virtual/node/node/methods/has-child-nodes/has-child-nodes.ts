import { getFirstChild } from '../../properties/first-child/first-child.ts';

/**
 * Returns `true` if `node` has child nodes.
 */
export function hasChildNodes(node: Node): boolean {
  return getFirstChild(node) !== null;
}
