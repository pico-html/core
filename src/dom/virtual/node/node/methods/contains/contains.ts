import { getParentNode } from '../../properties/parent-node/parent-node.ts';

/**
 * Returns `true` if `node` contains `childNode`.
 *
 * @reactive
 */
export function contains(node: Node, childNode: Node | null): boolean {
  while (true) {
    if (childNode === null) {
      return false;
    } else if (childNode === node) {
      return true;
    } else {
      childNode = getParentNode(childNode);
    }
  }
}
