export function isShadowRoot(node: Node): node is ShadowRoot {
  return node instanceof ShadowRoot;
}
