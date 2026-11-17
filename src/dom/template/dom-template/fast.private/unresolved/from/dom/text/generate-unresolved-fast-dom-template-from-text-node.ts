import type { UnresolvedFastDOMTemplate } from '../../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromText } from './generate-unresolved-fast-dom-template-from-text.ts';

/**
 * Generates an unresolved DOM template function based a given text node.
 *
 * @param {Text} node The text node whose content will be transformed into an unresolved DOM template.
 * @returns {UnresolvedFastDOMTemplate} The unresolved DOM template derived from the text node's data.
 */
export function generateUnresolvedFastDOMTemplateFromTextNode(
  node: Text,
): UnresolvedFastDOMTemplate {
  return generateUnresolvedFastDOMTemplateFromText(node.data);
}
