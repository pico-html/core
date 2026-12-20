import type { PreCookedTemplate } from '../../pre-cooked-template.ts';
import { generateUnresolvedDOMTemplateFromElement } from '../element/generate-unresolved-dom-template-from-element.ts';
import { generatePreCookedTemplateFromTextNode } from '../text/generate-pre-cooked-template-from-text-node/generate-pre-cooked-template-from-text-node.ts';

/**
 * Generates a template reproducing the provided node: elements are reproduced with
 * their attributes and children, text nodes with their data.
 *
 * @param node The node to reproduce.
 * @returns The template reproducing the node.
 * @throws When the node type is neither an element nor a text node.
 */
export function generatePreCookedTemplateFromNode(node: Node): PreCookedTemplate {
  switch (node.nodeType) {
    case Node.ELEMENT_NODE:
      return generateUnresolvedDOMTemplateFromElement(node as Element);
    case Node.TEXT_NODE:
      return generatePreCookedTemplateFromTextNode(node as Text);
    default:
      throw new Error(`Unsupported node type: ${node.nodeType}`);
  }
}
