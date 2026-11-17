import { isDocumentFragmentNode } from '../../base/document-fragment/is-document-fragment-node.ts';
import { isDocumentNode } from '../../base/document/is-document-node.ts';
import { isShadowRoot } from '../../extented/shadow-root/is-shadow-root.ts';
import type { RootNode } from './root-node.ts';

export function isRootNode(input: Node): input is RootNode {
  return isDocumentNode(input) || isDocumentFragmentNode(input) || isShadowRoot(input);
}
