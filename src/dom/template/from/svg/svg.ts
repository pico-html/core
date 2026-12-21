import { generateUnresolvedDOMTemplateFromSVG } from '../parsers.private/pre-cooked/svg/generate-unresolved-dom-template-from-svg.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates a DOM node from an "svg" template string.
 *
 * Works like {@link html}, except the template string is parsed as SVG: the generated
 * elements belong to the SVG namespace. The content must be namespaced SVG, starting
 * with an `<svg xmlns="http://www.w3.org/2000/svg">` root element.
 *
 * @example
 * ```ts
 * const label = signal('Pico');
 *
 * const icon = svg`
 *   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 20">
 *     <text x="0" y="15">${label}</text>
 *   </svg>
 * `;
 *
 * // icon renders the svg element with a reactive text
 * label.set('Hello');
 * // the text of the icon is now "Hello"
 * ```
 *
 * @param parts The static parts of the template string.
 * @param values The values interleaved with the static parts.
 * @returns The generated node, ready to be inserted into the document.
 * @throws When the content is not namespaced SVG.
 */
export const svg: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedDOMTemplateFromSVG,
);
