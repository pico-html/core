import { generatePreCookedTemplateFromChildNodes } from '../dom/node/child-nodes/generate-pre-cooked-template-from-child-nodes.ts';
import type { PreCookedTemplate } from '../pre-cooked-template.ts';

/**
 * Generates an unresolved DOM template from the provided HTML content.
 *
 * The content is parsed inside a `<template>` element, so that the context-sensitive
 * elements (like `<tr>` or `<td>`) are preserved as written.
 *
 * @param {string} content The HTML content as a string to be converted into an unresolved DOM template.
 * @returns {PreCookedTemplate} The generated unresolved DOM template created from the provided content.
 */
export function generateUnresolvedDOMTemplateFromHTML(content: string): PreCookedTemplate {
  const template: HTMLTemplateElement = document.createElement('template');
  template.innerHTML = content;

  return generatePreCookedTemplateFromChildNodes(template.content);
}
