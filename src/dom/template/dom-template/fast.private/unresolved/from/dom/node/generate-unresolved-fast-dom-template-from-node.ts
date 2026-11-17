import type { UnresolvedFastDOMTemplate } from '../../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromElement } from '../element/generate-unresolved-fast-dom-template-from-element.ts';
import { generateUnresolvedFastDOMTemplateFromTextNode } from '../text/generate-unresolved-fast-dom-template-from-text-node.ts';

/**
 * Generates an unresolved DOM template from a given Node.
 *
 * @param {Node} node The DOM Node from which the unresolved DOM template is created.
 * @returns {UnresolvedFastDOMTemplate} The unresolved DOM template representation of the input Node.
 * @throws {Error} If the Node type is unsupported.
 */
export function generateUnresolvedFastDOMTemplateFromNode(node: Node): UnresolvedFastDOMTemplate {
  switch (node.nodeType) {
    case Node.ELEMENT_NODE:
      return generateUnresolvedFastDOMTemplateFromElement(node as Element);
    case Node.TEXT_NODE:
      return generateUnresolvedFastDOMTemplateFromTextNode(node as Text);
    default:
      throw new Error(`Unsupported node type: ${node.nodeType}`);
  }
}
