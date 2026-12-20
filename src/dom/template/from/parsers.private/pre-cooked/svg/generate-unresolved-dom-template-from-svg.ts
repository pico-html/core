import { generateUnresolvedDOMTemplateFromElement } from '../dom/element/generate-unresolved-dom-template-from-element.ts';
import type { PreCookedTemplate } from '../pre-cooked-template.ts';

/**
 * Generates an unresolved DOM template from the provided SVG content string.
 *
 * @param {string} content The SVG content string to be parsed and converted into an unresolved DOM template.
 * @returns {PreCookedTemplate} The resulting unresolved DOM template generated from the provided SVG content.
 * @throws {Error} If the SVG does not have the required namespace of "http://www.w3.org/2000/svg".
 */
export function generateUnresolvedDOMTemplateFromSVG(content: string): PreCookedTemplate {
  const svg: SVGElement = new DOMParser().parseFromString(content, 'image/svg+xml')
    .documentElement as Element as SVGElement;

  if (svg.namespaceURI !== 'http://www.w3.org/2000/svg') {
    throw new Error('SVG must have a namespace of http://www.w3.org/2000/svg');
  }

  return generateUnresolvedDOMTemplateFromElement(svg);
}
