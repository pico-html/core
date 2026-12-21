import { isFragmentNode } from '../../../fragment/is-fragment-node.ts';
import { getFirstChild } from '../properties/first-child/first-child.ts';
import { getNextSibling } from '../properties/next-sibling/next-sibling.ts';

/**
 * Returns `node`'s first child node, if it is a `Fragment`, or `node` itself if it is not a `Fragment`.
 *
 * > Returns a _resolved_ Node as if `node` was treated as a `FirstChild`.
 *
 * @param {Node} node The node from which to retrieve the first child. If the node is a fragment,
 *  it will recursively check its child nodes until an _resolved_ first child is found.
 * @returns {ChildNode | null} The first _resolved_ child node if found; otherwise, null if no such node exists.
 */
export function resolveAsFirstChild(node: Node): ChildNode | null {
  if (isFragmentNode(node)) {
    let child: ChildNode | null = getFirstChild(node);
    while (child !== null) {
      const subFirstChild: ChildNode | null = resolveAsFirstChild(child);
      if (subFirstChild !== null) {
        return subFirstChild;
      }
      child = getNextSibling(child);
    }
    return null;
  } else {
    return node as ChildNode;
  }
}
