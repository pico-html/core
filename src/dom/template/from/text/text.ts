import { generatePreCookedTemplateFromText } from '../parsers.private/pre-cooked/dom/text/generate-pre-cooked-template-from-text.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "text" template string.
 */
export const text: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generatePreCookedTemplateFromText,
);
