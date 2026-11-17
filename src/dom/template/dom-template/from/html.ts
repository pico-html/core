import { generateUnresolvedFastDOMTemplateFromHTML } from '../fast.private/unresolved/from/html/generate-unresolved-fast-dom-template-from-html.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from './template-string.private/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "html" template string.
 */
export const html: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedFastDOMTemplateFromHTML,
);
