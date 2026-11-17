import type { UnresolvedFastDOMTemplate } from '../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromChildNodes } from '../dom/node/child-nodes/generate-unresolved-fast-dom-template-from-child-nodes.ts';

/**
 * Generates an unresolved DOM template from the provided HTML content.
 *
 * This method parses the given HTML string into a document, extracting the
 * body content and converting it into an unresolved DOM template.
 *
 * @param {string} content The HTML content as a string to be converted into an unresolved DOM template.
 * @returns {UnresolvedFastDOMTemplate} The generated unresolved DOM template created from the provided content.
 */
export function generateUnresolvedFastDOMTemplateFromHTML(
  content: string,
): UnresolvedFastDOMTemplate {
  return generateUnresolvedFastDOMTemplateFromChildNodes(
    new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>${content}</body></html>`,
      'text/html',
    ).body,
  );
}
