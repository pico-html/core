import { isShadowRoot } from '../../../../shadow-root/is-shadow-root.ts';
import { getParentNode } from '../../properties/parent-node/parent-node.ts';

/**
 * Returns the context object's root, which optionally includes the shadow root if it is available.
 *
 * @reactive
 */
export function getRootNode(node: Node, options?: GetRootNodeOptions): Node {
  while (true) {
    const parentNode: ParentNode | null = getParentNode(node);

    if (parentNode === null) {
      if (isShadowRoot(node)) {
        if (options?.composed) {
          node = node.host;
        } else {
          return node;
        }
      } else {
        return node;
      }
    } else {
      node = parentNode;
    }
  }
}
