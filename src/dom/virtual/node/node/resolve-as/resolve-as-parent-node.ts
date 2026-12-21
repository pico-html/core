import { isFragmentNode } from '../../../fragment/is-fragment-node.ts';
import { getParentNode } from '../properties/parent-node/parent-node.ts';

/**
 * Recursively searches from `node`, and its parents, for the first node that is not a `Fragment`.
 *
 * > Returns a _resolved_ Node as if `node` was treated as a `ParentNode`.
 *
 * @param {Node} node The starting node to be treated as a `ParentNode`.
 * @returns {ParentNode | null} The resolved parent node if found, or null if no parent node exists.
 */
export function resolveAsParentNode(node: Node): ParentNode | null {
  let parentNode: ParentNode | null = node as ParentNode;

  while (isFragmentNode(parentNode) && (parentNode = getParentNode(parentNode)) !== null);

  return parentNode;
}
