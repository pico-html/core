import { isDocumentNode } from '../../../../document/is-document-node.ts';
import { isShadowRoot } from '../../../../shadow-root/is-shadow-root.ts';
import { getParentNode } from '../parent-node/parent-node.ts';

/**
 * Returns a boolean indicating whether the node is connected (directly or indirectly) to a Document object.
 *
 * @reactive
 */
export function isConnected(node: Node): boolean {
  if (isDocumentNode(node)) {
    return node.isConnected;
  } else if (isShadowRoot(node)) {
    return isConnected(node.host);
  } else {
    const parentNode: ParentNode | null = getParentNode(node);
    return parentNode !== null && isConnected(parentNode);
  }
}
