import { isFragmentNode } from '../../../fragment/is-fragment-node.ts';
import { getFirstChild } from '../properties/first-child/first-child.ts';
import { getNextSibling } from '../properties/next-sibling/next-sibling.ts';

/**
 * Recursively collects and returns a list of _resolved_ nodes:
 *
 * - if `node` is a `Fragment`, it will recursively collect its _resolved_ child nodes.
 * - else, it will return an array containing only `node`.
 *
 * > Returns the list of _resolved_ Nodes composing `node`, or `node` itself if it is not a `Fragment`.
 *
 * @param {Node} node The starting node from which child nodes will be collected.
 * @param {Node[]} [childNodes=[]] An optional array to accumulate child nodes during recursion.
 * @returns {Node[]} An array of _resolved_ child nodes.
 */
export function resolveAsChildNodes(node: Node, childNodes: Node[] = []): Node[] {
  if (isFragmentNode(node)) {
    let child: ChildNode | null = getFirstChild(node);
    while (child !== null) {
      resolveAsChildNodes(child, childNodes);
      child = getNextSibling(child);
    }
  } else {
    childNodes.push(node);
  }

  return childNodes;
}
