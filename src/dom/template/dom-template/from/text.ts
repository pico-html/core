import { generateUnresolvedFastDOMTemplateFromText } from '../fast.private/unresolved/from/dom/text/generate-unresolved-fast-dom-template-from-text.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from './template-string.private/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "text" template string.
 */
export const text: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedFastDOMTemplateFromText,
);
