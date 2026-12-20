import { generateUnresolvedDOMTemplateFromHTML } from '../parsers.private/pre-cooked/html/generate-unresolved-dom-template-from-html.ts';
import {
  type DOMTemplateFromTemplateStrings,
  generateDOMTemplateFromTemplateStrings,
} from '../parsers.private/template-string/generate-dom-template-from-template-strings.ts';

/**
 * Generates a DOM node from an "html" template string.
 *
 * The template string is parsed once, then rendered with the current values on each
 * invocation. It may contain a single root element, or several roots, in which case a
 * `Fragment` container is generated.
 *
 * The supported values are:
 * - primitives are rendered as text, or as attribute value in an attribute position
 *   (`null`, `undefined` and `false` remove the attribute, `true` sets it empty),
 * - `Node`s are inserted as is,
 * - `Signal`s create a reactive binding, updated on each signal change,
 * - functions in an event listener position (`onclick=${...}`) are added as listeners.
 *
 * Directive attributes provide additional behaviours:
 * - `#ref=${hook}` invokes the element reference hook with the generated element,
 * - `#props=${record}` sets the record entries as element properties (signals included),
 *   typed by {@link Props}.
 *
 * @example
 * ```ts
 * const name = signal('World');
 *
 * const container = html`<div class=${'card'}>Hello ${name}!</div>`;
 *
 * // container renders `<div class="card">Hello World!</div>`
 * name.set('Pico');
 * // container now renders `<div class="card">Hello Pico!</div>`
 * ```
 *
 * @example
 * Event listeners and reactive attributes:
 * ```ts
 * const disabled = signal(false);
 * const onClick = (): void => console.log('clicked');
 *
 * const button = html`<button onclick=${onClick} disabled=${disabled}>Click</button>`;
 * ```
 *
 * @param parts The static parts of the template string.
 * @param values The values interleaved with the static parts.
 * @returns The generated node, ready to be inserted into the document.
 * @throws When the template string contains an unsupported node (e.g. a comment).
 */
export const html: DOMTemplateFromTemplateStrings = generateDOMTemplateFromTemplateStrings(
  generateUnresolvedDOMTemplateFromHTML,
);
