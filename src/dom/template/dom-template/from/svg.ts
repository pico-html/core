import { generateUnresolvedFastDOMTemplateFromSVG } from '../fast.private/unresolved/from/svg/generate-unresolved-fast-dom-template-from-svg.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from './template-string.private/generate-dom-template-from-template-strings.ts';

/**
 * Generates a `DOMTemplate` from a "svg" template string.
 */
export const svg: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedFastDOMTemplateFromSVG,
);
