import { generatePreCookedTemplateFromChildNodes } from '../dom/node/child-nodes/generate-pre-cooked-template-from-child-nodes.ts';
import type { PreCookedTemplate } from '../pre-cooked-template.ts';

/**
 * Generates an unresolved DOM template from the provided HTML content.
 *
 * This method parses the given HTML string into a document, extracting the
 * body content and converting it into an unresolved DOM template.
 *
 * @param {string} content The HTML content as a string to be converted into an unresolved DOM template.
 * @returns {PreCookedTemplate} The generated unresolved DOM template created from the provided content.
 */
export function generateUnresolvedDOMTemplateFromHTML(content: string): PreCookedTemplate {
  return generatePreCookedTemplateFromChildNodes(
    new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>${content}</body></html>`,
      'text/html',
    ).body,
  );
}
