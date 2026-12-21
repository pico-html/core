/**
 * Returns `true` if `node` is an `Element` node.
 */
export function isElementNode(node: Node): node is Element {
  return node.nodeType === Node.ELEMENT_NODE;
}
