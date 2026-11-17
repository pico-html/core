/**
 * A function to apply fastly a `DOMTemplate`
 */
export interface FastDOMTemplate {
  (parentNode: Node, referenceNode: Node | null): void;
}
