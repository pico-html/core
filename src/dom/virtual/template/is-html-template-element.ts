/**
 * Returns `true` if `node` is an `HTMLTemplateElement`.
 */
export function isHTMLTemplateElement(node: Node): node is HTMLTemplateElement {
  return node instanceof HTMLTemplateElement;
}
