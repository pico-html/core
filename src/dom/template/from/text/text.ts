import { generatePreCookedTemplateFromText } from '../parsers.private/pre-cooked/dom/text/generate-pre-cooked-template-from-text.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates text content from a "text" template string.
 *
 * The supported values are:
 * - primitives are stringified into the text,
 * - `Node`s are inserted as is (mixed content generates a document fragment),
 * - `Signal`s create a reactive text, updated on each signal change.
 *
 * @example
 * ```ts
 * const count = signal(3);
 *
 * const label = text`You have ${count} unread messages`;
 *
 * // label renders "You have 3 unread messages"
 * count.set(5);
 * // label now renders "You have 5 unread messages"
 * ```
 *
 * @param parts The static parts of the template string.
 * @param values The values interleaved with the static parts.
 * @returns The generated text node, or a document fragment when the content mixes text
 * and nodes.
 */
export const text: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generatePreCookedTemplateFromText,
);
