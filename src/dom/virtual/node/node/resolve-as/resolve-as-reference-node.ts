import { getNextSibling } from '../properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../properties/parent-node/parent-node.ts';
import { resolveAsFirstChild } from './resolve-as-first-child.ts';
import { resolveAsParentNode } from './resolve-as-parent-node.ts';

/**
 * Returns a _resolved_ Node as if `referenceNode` was treated as a `ReferenceNode`.
 *
 * @param {Node} parentNode The parent node in which the insertion would occur.
 * @param {ChildNode | null} referenceNode The reference node, or `null` to search after `parentNode`.
 * @returns {ChildNode | null} The first _resolved_ Node marking the insertion position, or null if none exists.
 */
export function resolveAsReferenceNode(
  parentNode: Node,
  referenceNode: Node | null,
): ChildNode | null {
  if (referenceNode === null) {
    // we must append the node at the end of <parentNode>, so we must search on the node after <parentNode>.

    const superParentNode: ParentNode | null = getParentNode(parentNode);

    if (superParentNode === null) {
      // we're at the end of <parentNode>, so we may return null.
      return null;
    } else {
      // we have to be sure that the native ParentNode is the same as the one provided, as we leave the scope of <parentNode> (we explore after).
      if (resolveAsParentNode(superParentNode) === resolveAsParentNode(parentNode)) {
        // we continue to search with the node after <parentNode>
        return resolveAsReferenceNode(superParentNode, getNextSibling(parentNode));
      } else {
        // we left the scope of <parentNode>, meaning we're at the end, so we may return null.
        return null;
      }
    }
  } else {
    console.assert(getParentNode(referenceNode) === parentNode);
    const nativeFirstChild: Node | null = resolveAsFirstChild(referenceNode);
    if (nativeFirstChild === null) {
      // the <referenceNode> does not contain any native Node, so we continue to search with the node after <referenceNode>.
      return resolveAsReferenceNode(parentNode, getNextSibling(referenceNode));
    } else {
      // the <referenceNode> contains at least one native Node, so we use this node as reference.
      return nativeFirstChild as ChildNode;
    }
  }
}
