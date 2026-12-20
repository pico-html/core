import { isDocumentFragmentNode } from '../../document-fragment/is-document-fragment-node.ts';
import { isDocumentNode } from '../../document/is-document-node.ts';
import { isShadowRoot } from '../../shadow-root/is-shadow-root.ts';
import type { RootNode } from './root-node.ts';

export function isRootNode(node: Node): node is RootNode {
  return isDocumentNode(node) || isDocumentFragmentNode(node) || isShadowRoot(node);
}
