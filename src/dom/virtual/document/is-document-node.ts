/**
 * Returns `true` if `node` is a `Document` node.
 */
export function isDocumentNode(node: Node): node is Document {
  return node.nodeType === Node.DOCUMENT_NODE;
}
