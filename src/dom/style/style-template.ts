import type { UndoFunction } from '@xstd/undo-function';
import { isDocumentNode } from '../node-types/base/document/is-document-node.ts';
import { isShadowRoot } from '../node-types/extented/shadow-root/is-shadow-root.ts';
import { styleSheet } from './style-sheet.ts';

export interface StyleTemplateParseOptions {
  readonly attributeName?: string;
}

/**
 * Represents a style template that provides functionality for parsing, processing, and dynamically applying
 * styles to DOM elements. This includes generating unique attribute-based selectors, injecting styles
 * into documents or shadow roots, and enabling removal of applied styles.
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
    {
      attributeName = `st-${Math.floor(Math.random() * 0x1_0000_0000)
        .toString(16)
        .padStart(8, '0')}-${Date.now().toString(16).padStart(12, '0')}`,
    }: StyleTemplateParseOptions = {},
  ): StyleTemplate {
    const sheet: CSSStyleSheet = styleSheet(input);
    sheet.replaceSync(replaceCSSStyleSheetHostSelector(sheet, `[${attributeName}]`).join('\n'));

    return new StyleTemplate(attributeName, sheet);
  }

  readonly #attributeName: string;
  readonly #sheet: CSSStyleSheet;
  readonly #injected: WeakMap<DocumentOrShadowRoot, number>;

  /**
   * Creates an instance of the class.
   *
   * @param {string} attributeName The name of the attribute used as selector.
   * @param {CSSStyleSheet} sheet The CSSStyleSheet where styles are defined.
   */
  constructor(attributeName: string, sheet: CSSStyleSheet) {
    this.#attributeName = attributeName;
    this.#sheet = sheet;
    this.#injected = new WeakMap();
  }

  get attributeName(): string {
    return this.#attributeName;
  }

  get selector(): string {
    return `[${this.#attributeName}]`;
  }

  /**
   * Injects the specified stylesheet into the given container.
   * If the container has already been injected with the stylesheet, it increments the injection count.
   *
   * @param {DocumentOrShadowRoot} container The document or shadow root into which the stylesheet will be injected.
   */
  #inject(container: DocumentOrShadowRoot): void {
    const count: number | undefined = this.#injected.get(container);

    if (count === undefined) {
      this.#injected.set(container, 1);
      container.adoptedStyleSheets.push(this.#sheet);
    } else {
      this.#injected.set(container, count + 1);
    }
  }

  /**
   * Removes a stylesheet from the specified container or decrements its reference count.
   *
   * @param {DocumentOrShadowRoot} container The document or shadow root where the stylesheet is injected.
   */
  #remove(container: DocumentOrShadowRoot): void {
    const count: number | undefined = this.#injected.get(container);
    console.assert(count !== undefined);

    if (count === 1) {
      this.#injected.delete(container);
      const index: number = container.adoptedStyleSheets.indexOf(this.#sheet);
      console.assert(index !== -1);
      container.adoptedStyleSheets.splice(index, 1);
    } else {
      this.#injected.set(container, count! - 1);
    }
  }

  /**
   * Retrieves the container for a given node. The container can be a Document or a ShadowRoot.
   *
   * @param {Node} node The starting node from which to find the container.
   * @returns {DocumentOrShadowRoot} The document or shadow root containing the node.
   * @throws {Error} If no container is found.
   */
  #getContainer(node: Node): DocumentOrShadowRoot {
    let container: Node | null = node;

    while (container !== null) {
      if (isDocumentNode(container) || isShadowRoot(container)) {
        return container;
      } else {
        container = container.parentNode;
      }
    }

    throw new Error('Could not find container');
  }

  /**
   * Applies this style template to the specified DOM element by adding an attribute, injecting styles,
   * and setting up an undo function to remove the applied styles.
   *
   * @param {Element} node The DOM element to which the style template should be applied.
   * @returns {UndoFunction} A function that, when called, removes the applied style template
   *  from the DOM element and its container. Call this function when the Node becomes disconnected from the DOM.
   */
  applyTo(node: Element): UndoFunction {
    if (node.hasAttribute(this.#attributeName)) {
      throw new Error(`StyleTemplate [${this.#attributeName}] already applied.`);
    }

    const container: DocumentOrShadowRoot = this.#getContainer(node);

    node.setAttribute(this.#attributeName, '');
    this.#inject(container);

    let removed: boolean = false;

    return (): void => {
      if (!removed) {
        removed = true;
        node.removeAttribute(this.#attributeName);
        this.#remove(container);
      }
    };
  }
}

/*---*/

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

      position = index + 5 /*':host'.length */;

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

      position = index + 13 /*':host-context'.length*/;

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
