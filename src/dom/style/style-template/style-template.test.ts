import type { UndoFunction } from '@xstd/undo-function';
import { afterEach, describe, expect, test } from 'vitest';
import { StyleTemplate } from './style-template.ts';

describe('StyleTemplate', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('parse', () => {
    test('Generates an attribute name with the "st-" prefix', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }');

      expect(template.attributeName).toMatch(/^st-[0-9a-f-]+$/);
      expect(template.selector).toBe(`[${template.attributeName}]`);
    });

    test('Generates a different attribute name for each parsed template', () => {
      const first: StyleTemplate = StyleTemplate.parse('div { color: red; }');
      const second: StyleTemplate = StyleTemplate.parse('div { color: red; }');

      expect(first.attributeName).not.toBe(second.attributeName);
    });

    test('Uses the provided attribute name', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }', {
        attributeName: 'custom-name',
      });

      expect(template.attributeName).toBe('custom-name');
      expect(template.selector).toBe('[custom-name]');
    });

    test('Replaces the ":host" selector by the attribute selector', () => {
      const template: StyleTemplate = StyleTemplate.parse(':host { color: red; }');
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect(sheet?.cssRules.length).toBe(1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.cssText).toBe(
        `${template.selector} { color: red; }`,
      );

      undo();
    });

    test('Replaces the ":host(...)" selector by the attribute selector combined with the argument', () => {
      const template: StyleTemplate = StyleTemplate.parse(':host(.foo) { color: green; }');
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        `${template.selector}.foo`,
      );

      undo();
    });

    test('Replaces the ":host-context(...)" selector by the argument followed by the attribute selector', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        ':host-context(.foo) span { color: blue; }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        `.foo ${template.selector} span`,
      );

      undo();
    });

    test('Keeps the selector part preceding ":host-context(...)"', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        'div :host-context(.foo) span { color: blue; }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        `div .foo ${template.selector} span`,
      );

      undo();
    });

    test('Replaces host selectors inside "@media" rules', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        '@media (min-width: 100px) { :host { color: yellow; } }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      const mediaRule: CSSMediaRule | undefined = sheet?.cssRules[0] as CSSMediaRule | undefined;
      expect(mediaRule?.media.mediaText).toBe('(min-width: 100px)');
      expect((mediaRule?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        template.selector,
      );

      undo();
    });

    test('Replaces host selectors inside "@supports" rules', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        '@supports (display: grid) { :host { display: grid; } }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      const supportsRule: CSSSupportsRule | undefined = sheet?.cssRules[0] as
        CSSSupportsRule | undefined;
      expect(supportsRule?.conditionText).toBe('(display: grid)');
      expect((supportsRule?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        template.selector,
      );

      undo();
    });

    test('Replaces host selectors inside "@container" rules', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        '@container (min-width: 50px) { :host { color: purple; } }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      const containerRule: CSSContainerRule | undefined = sheet?.cssRules[0] as
        CSSContainerRule | undefined;
      expect(containerRule?.conditionText).toBe('(min-width: 50px)');
      expect((containerRule?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        template.selector,
      );

      undo();
    });

    test('Replaces the ":host-context(...)" selector containing nested parentheses', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        ':host-context(.foo:not(.bar)) span { color: blue; }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        `.foo:not(.bar) ${template.selector} span`,
      );

      undo();
    });

    test('Replaces the ":host-context" selector without argument by the attribute selector', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        'div :host-context span { color: blue; }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.selectorText).toBe(
        `div ${template.selector} span`,
      );

      undo();
    });

    test('Keeps rules without host selector unchanged', () => {
      const template: StyleTemplate = StyleTemplate.parse(
        '@keyframes spin { from { transform: rotate(0deg); } }',
      );
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);

      const undo: UndoFunction = template.applyTo(element);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect(sheet?.cssRules[0]?.cssText).toContain('@keyframes spin');
      expect(sheet?.cssRules[0]?.cssText).not.toContain(template.selector);

      undo();
    });

    test('Throws when the ":host(" parenthesis is never closed', () => {
      // the ":host(" occurrence inside the quoted attribute value is not a host
      // selector, and the selector contains no closing parenthesis at all
      expect(() => StyleTemplate.parse('[data-x=":host("] { color: red; }')).toThrow(
        'Missing closing parenthesis',
      );
    });

    test('Throws when the ":host(...)" parenthesis nesting is too deep', () => {
      expect(() =>
        StyleTemplate.parse(`:host(${'('.repeat(500)}${')'.repeat(500)}) { color: red; }`),
      ).toThrow('Too much parenthesis nesting');
    });
  });

  describe('applyTo', () => {
    test('Sets the attribute on the element and adopts the stylesheet into its document', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }');
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);
      const initialCount: number = document.adoptedStyleSheets.length;

      const undo: UndoFunction = template.applyTo(element);

      expect(element.hasAttribute(template.attributeName)).toBe(true);
      expect(element.getAttribute(template.attributeName)).toBe('');
      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      undo();
    });

    test('Removes the adopted stylesheet when the undo function is called', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }');
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);
      const initialCount: number = document.adoptedStyleSheets.length;

      const undo: UndoFunction = template.applyTo(element);

      undo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Shares the adopted stylesheet between elements until every undo function is called', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }');
      const firstElement: HTMLElement = document.createElement('div');
      const secondElement: HTMLElement = document.createElement('div');
      document.body.append(firstElement, secondElement);
      const initialCount: number = document.adoptedStyleSheets.length;

      const firstUndo: UndoFunction = template.applyTo(firstElement);
      const secondUndo: UndoFunction = template.applyTo(secondElement);

      expect(firstElement.hasAttribute(template.attributeName)).toBe(true);
      expect(secondElement.hasAttribute(template.attributeName)).toBe(true);
      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      firstUndo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      secondUndo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Throws when the element is not connected to a document or a shadow root', () => {
      const template: StyleTemplate = StyleTemplate.parse('div { color: red; }');
      const element: HTMLElement = document.createElement('div');

      expect(() => template.applyTo(element)).toThrow('Could not find container');
      expect(element.hasAttribute(template.attributeName)).toBe(false);
    });
  });
});
