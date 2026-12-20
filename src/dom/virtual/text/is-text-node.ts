/**
 * Returns `true` if `node` is a `Text` node.
 */
export function isTextNode(node: Node): node is Text {
  return node.nodeType === Node.TEXT_NODE;
}
