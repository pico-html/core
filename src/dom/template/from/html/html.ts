import { generateUnresolvedDOMTemplateFromHTML } from '../parsers.private/pre-cooked/html/generate-unresolved-dom-template-from-html.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "html" template string.
 */
export const html: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedDOMTemplateFromHTML,
);
