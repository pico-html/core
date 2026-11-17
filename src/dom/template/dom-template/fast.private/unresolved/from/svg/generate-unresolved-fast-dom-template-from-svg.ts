import type { UnresolvedFastDOMTemplate } from '../../unresolved-fast-dom-template.ts';
import { generateUnresolvedFastDOMTemplateFromElement } from '../dom/element/generate-unresolved-fast-dom-template-from-element.ts';

/**
 * Generates an unresolved DOM template from the provided SVG content string.
 *
 * @param {string} content The SVG content string to be parsed and converted into an unresolved DOM template.
 * @returns {UnresolvedFastDOMTemplate} The resulting unresolved DOM template generated from the provided SVG content.
 * @throws {Error} If the SVG does not have the required namespace of "http://www.w3.org/2000/svg".
 */
export function generateUnresolvedFastDOMTemplateFromSVG(
  content: string,
): UnresolvedFastDOMTemplate {
  const svg: SVGElement = new DOMParser().parseFromString(content, 'image/svg+xml')
    .documentElement as Element as SVGElement;

  if (svg.namespaceURI !== 'http://www.w3.org/2000/svg') {
    throw new Error('SVG must have a namespace of http://www.w3.org/2000/svg');
  }

  return generateUnresolvedFastDOMTemplateFromElement(svg);
}
