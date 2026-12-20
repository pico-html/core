import type { UndoFunction } from '@xstd/undo-function';
import { uid } from '../../../libs/uid/uid.private.ts';
import { InjectableStyleSheet } from '../injectable-style-sheet/injectable-style-sheet.ts';
import { styleSheet } from '../style-sheet/style-sheet.ts';

/**
 * The options for parsing a style template.
 */
export interface StyleTemplateParseOptions {
  /** The attribute name used as selector. Defaults to a unique generated name (prefixed with `st-`). */
  readonly attributeName?: string;
}

/**
 * Represents a style template that provides functionality for parsing, processing, and dynamically applying
 * styles to DOM elements. This includes generating unique attribute-based selectors, injecting styles
 * into documents or shadow roots, and enabling removal of applied styles.
 *
 * @example
 * ```ts
 * const template = StyleTemplate.parse(':host { color: red; }');
 *
 * const element = html`<button #ref=${style(template)}>Click</button>`;
 *
 * document.body.appendChild(element);
 * // The button matches the generated `[st-<uuid>]` attribute selector and is styled in red.
 * ```
 */
export class StyleTemplate {
  /**
   * Parses a style template from the provided input string and processes it by generating a dynamic attribute name
   * and replacing host selectors in the CSS style sheet by this attribute selector.
   *
   * @param {string} input The source CSS string to parse and process.
   * @param {Object} [options] Optional parameters.
   * @param {string} [options.attributeName] A custom attribute name to be used. If not provided, a unique attribute name is generated.
   * @returns {StyleTemplate} A parsed and processed instance of the StyleTemplate.
   */
  static parse(
    input: string,
    { attributeName = `st-${uid()}` }: StyleTemplateParseOptions = {},
  ): StyleTemplate {
    const sheet: CSSStyleSheet = styleSheet(input);
    sheet.replaceSync(replaceCSSStyleSheetHostSelector(sheet, `[${attributeName}]`).join('\n'));

    return new StyleTemplate(attributeName, sheet);
  }

  readonly #attributeName: string;
  readonly #injectableStyleSheet: InjectableStyleSheet;

  /**
   * Creates an instance of the class.
   *
   * @param {string} attributeName The name of the attribute used as selector.
   * @param {CSSStyleSheet} sheet The CSSStyleSheet where styles are defined.
   */
  constructor(attributeName: string, sheet: CSSStyleSheet) {
    this.#attributeName = attributeName;
    this.#injectableStyleSheet = new InjectableStyleSheet(sheet);
  }

  get attributeName(): string {
    return this.#attributeName;
  }

  get selector(): string {
    return `[${this.#attributeName}]`;
  }

  /**
   * Applies this style template to the specified DOM element by adding the template's attribute to it
   * and injecting its styles into the element's container.
   *
   * @param {Element} node The DOM element to which the style template should be applied.
   * @returns {UndoFunction} A function that, when called, removes the injected stylesheet from
   *  the element's container. The applied attribute is left on the element. Call this function
   *  when the Node becomes disconnected from the DOM.
   */
  applyTo(node: Element): UndoFunction {
    const undo: UndoFunction = this.#injectableStyleSheet.injectFrom(node);
    node.setAttribute(this.#attributeName, '');
    return undo;
  }
}

/* INTERNAL */

function replaceCSSStyleSheetHostSelector(
  sheet: CSSStyleSheet,
  hostSelector: string,
): readonly string[] {
  return replaceCSSRuleListHostSelector(sheet.cssRules, hostSelector);
}

function replaceCSSRuleListHostSelector(
  ruleList: CSSRuleList,
  hostSelector: string,
): readonly string[] {
  const lines: string[] = [];

  for (let i: number = 0; i < ruleList.length; i++) {
    const ruleLines: readonly string[] = replaceCSSRuleHostSelector(ruleList[i], hostSelector);

    for (let j: number = 0; j < ruleLines.length; j++) {
      lines.push(ruleLines[j]);
    }
  }

  return lines;
}

function replaceCSSRuleHostSelector(rule: CSSRule, hostSelector: string): readonly string[] {
  if (rule instanceof CSSStyleRule) {
    return replaceCSSStyleRuleHostSelector(rule, hostSelector);
  } else if (rule instanceof CSSMediaRule) {
    return replaceCSSMediaRuleHostSelector(rule, hostSelector);
  } else if (rule instanceof CSSSupportsRule) {
    return replaceCSSSupportsRuleHostSelector(rule, hostSelector);
  } else if (rule instanceof CSSContainerRule) {
    return replaceCSSContainerRuleHostSelector(rule, hostSelector);
  } else {
    return [rule.cssText];
  }
}

function replaceCSSStyleRuleHostSelector(
  rule: CSSStyleRule,
  hostSelector: string,
): readonly string[] {
  console.assert(rule.cssText.startsWith(rule.selectorText));

  const newSelector: string = replaceCSSSelectorHostAndHostContextSelectors(
    rule.selectorText,
    hostSelector,
  );

  return [`${newSelector}${rule.cssText.slice(rule.selectorText.length)}`];
}

function replaceCSSMediaRuleHostSelector(
  rule: CSSMediaRule,
  hostSelector: string,
): readonly string[] {
  return [
    `@media ${rule.media.mediaText} {`,
    ...indentLines(replaceCSSGroupingRuleHostSelector(rule, hostSelector)),
    `}`,
  ];
}

function replaceCSSSupportsRuleHostSelector(
  rule: CSSSupportsRule,
  hostSelector: string,
): readonly string[] {
  return [
    `@supports ${rule.conditionText} {`,
    ...indentLines(replaceCSSGroupingRuleHostSelector(rule, hostSelector)),
    `}`,
  ];
}

function replaceCSSContainerRuleHostSelector(
  rule: CSSContainerRule,
  hostSelector: string,
): readonly string[] {
  return [
    `@container ${rule.conditionText} {`,
    ...indentLines(replaceCSSGroupingRuleHostSelector(rule, hostSelector)),
    `}`,
  ];
}

function replaceCSSGroupingRuleHostSelector(
  rule: CSSGroupingRule,
  hostSelector: string,
): readonly string[] {
  return replaceCSSRuleListHostSelector(rule.cssRules, hostSelector);
}

function replaceCSSSelectorHostAndHostContextSelectors(
  selector: string,
  hostSelector: string,
): string {
  // ':host-context' must be replaced before ':host': ':host' is a prefix of
  // ':host-context', so a ':host' replacement running first would corrupt its
  // selector into `${hostSelector}-context(...)`.
  return replaceCSSSelectorHostSelector(
    replaceCSSSelectorHostContextSelector(selector, hostSelector),
    hostSelector,
  );
}

function replaceCSSSelectorHostSelector(selector: string, hostSelector: string): string {
  let newSelector: string = '';
  let position: number = 0;

  while (position < selector.length) {
    const index: number = selector.indexOf(':host', position);
    if (index === -1) {
      newSelector += selector.slice(position);
      position = selector.length;
    } else {
      const selectorBefore: string = selector.slice(position, index);
      let selectorHostSelf: string;

      position = index + 5; /*':host'.length */

      if (selector.startsWith('(', position)) {
        const i: number = extractParenthesisContent(selector, position);
        selectorHostSelf = selector.slice(position + 1, i - 1);
        position = i;
      } else {
        selectorHostSelf = '';
      }

      newSelector += `${selectorBefore}${hostSelector}${selectorHostSelf}`;
    }
  }

  return newSelector;
}

function replaceCSSSelectorHostContextSelector(selector: string, hostSelector: string): string {
  // https://blog.angular-university.io/angular-host-context/
  // https://developer.mozilla.org/en-US/docs/Web/CSS/:host-context()

  let newSelector: string = '';
  let position: number = 0;

  while (position < selector.length) {
    const index: number = selector.indexOf(':host-context', position);

    if (index === -1) {
      newSelector += selector.slice(position);
      position = selector.length;
    } else {
      const selectorBefore: string = selector.slice(position, index);
      let selectorGenericCSSStyleRule: string;

      position = index + 13; /*':host-context'.length*/

      if (selector.startsWith('(', position)) {
        const i: number = extractParenthesisContent(selector, position);
        selectorGenericCSSStyleRule = `${selector.slice(position + 1, i - 1)} `;
        position = i;
      } else {
        selectorGenericCSSStyleRule = '';
      }

      newSelector += `${selectorBefore}${selectorGenericCSSStyleRule}${hostSelector}`;
    }
  }

  return newSelector;
}

function extractParenthesisContent(input: string, position: number = 0): number {
  let count: number = 1;
  let i: number = position + 1;
  let j: number = 1000;

  while (count > 0 && j-- > 0) {
    const a: number = input.indexOf(')', i);
    const b: number = input.indexOf('(', i);

    if (a === -1) {
      throw new Error('Missing closing parenthesis');
    }

    if (a < b || b === -1) {
      count--;
      i = a + 1;
    } else {
      count++;
      i = b + 1;
    }
  }

  if (j <= 0) {
    throw new Error('Too much parenthesis nesting');
  }

  return i;
}

function indentLines(lines: readonly string[], indent: string = '  '): readonly string[] {
  return lines.map((line: string): string => indent + line);
}
