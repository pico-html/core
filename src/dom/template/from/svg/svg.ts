import { generateUnresolvedDOMTemplateFromSVG } from '../parsers.private/pre-cooked/svg/generate-unresolved-dom-template-from-svg.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "svg" template string.
 */
export const svg: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedDOMTemplateFromSVG,
);
