/**
 * Returns `true` if `node` is a `DocumentFragment` node.
 */
export function isDocumentFragmentNode(node: Node): node is DocumentFragment {
  return node.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
}
