import type { PreCookedTemplate } from '../../pre-cooked-template.ts';
import { generatePreCookedTemplateFromCommentNode } from '../comment/generate-pre-cooked-template-from-comment-node/generate-pre-cooked-template-from-comment-node.ts';
import { generateUnresolvedDOMTemplateFromElement } from '../element/generate-unresolved-dom-template-from-element.ts';
import { generatePreCookedTemplateFromTextNode } from '../text/generate-pre-cooked-template-from-text-node/generate-pre-cooked-template-from-text-node.ts';

/**
 * Generates a template reproducing the provided node: elements are reproduced with
 * their attributes and children, text and comment nodes with their data.
 *
 * @param node The node to reproduce.
 * @returns The template reproducing the node.
 * @throws When the node type is not supported.
 */
export function generatePreCookedTemplateFromNode(node: Node): PreCookedTemplate {
  switch (node.nodeType) {
    case Node.ELEMENT_NODE:
      return generateUnresolvedDOMTemplateFromElement(node as Element);
    case Node.TEXT_NODE:
      return generatePreCookedTemplateFromTextNode(node as Text);
    case Node.COMMENT_NODE:
      return generatePreCookedTemplateFromCommentNode(node as Comment);
    default:
      throw new Error(`Unsupported node type: ${node.nodeType}`);
  }
}
