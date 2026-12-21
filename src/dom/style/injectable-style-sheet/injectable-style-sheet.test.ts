import type { UndoFunction } from '@xstd/undo-function';
import { afterEach, describe, expect, test } from 'vitest';
import { InjectableStyleSheet } from './injectable-style-sheet.ts';

describe('InjectableStyleSheet', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('parse', () => {
    test('Creates an instance with a stylesheet containing the provided CSS rules', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');

      const undo: UndoFunction = injectableStyleSheet.inject(document);

      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      expect(sheet?.cssRules.length).toBe(1);
      expect((sheet?.cssRules[0] as CSSStyleRule | undefined)?.cssText).toBe('div { color: red; }');

      undo();
    });

    test('Forwards the options to the created CSSStyleSheet', () => {
      const injectableStyleSheet: InjectableStyleSheet = InjectableStyleSheet.parse(
        'div { color: red; }',
        { disabled: true },
      );

      const undo: UndoFunction = injectableStyleSheet.inject(document);

      expect(document.adoptedStyleSheets.at(-1)?.disabled).toBe(true);

      undo();
    });
  });

  describe('inject', () => {
    test('Adopts the stylesheet into the container', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const initialCount: number = document.adoptedStyleSheets.length;

      const undo: UndoFunction = injectableStyleSheet.inject(document);

      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      undo();
    });

    test('Removes the stylesheet when the undo function is called', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const initialCount: number = document.adoptedStyleSheets.length;
      const undo: UndoFunction = injectableStyleSheet.inject(document);

      undo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Keeps the stylesheet until every undo function is called', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const initialCount: number = document.adoptedStyleSheets.length;
      const firstUndo: UndoFunction = injectableStyleSheet.inject(document);
      const secondUndo: UndoFunction = injectableStyleSheet.inject(document);

      firstUndo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      secondUndo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Ignores a second call of the same undo function', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const otherInjectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('span { color: blue; }');
      const initialCount: number = document.adoptedStyleSheets.length;
      const undo: UndoFunction = injectableStyleSheet.inject(document);
      const otherUndo: UndoFunction = otherInjectableStyleSheet.inject(document);

      undo();
      undo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      otherUndo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Throws when the stylesheet was externally removed from the container', () => {
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const initialCount: number = document.adoptedStyleSheets.length;
      const undo: UndoFunction = injectableStyleSheet.inject(document);
      const sheet: CSSStyleSheet | undefined = document.adoptedStyleSheets.at(-1);
      document.adoptedStyleSheets.splice(document.adoptedStyleSheets.indexOf(sheet!), 1);

      expect(() => undo()).toThrow('The injected stylesheet could not be found in this container');
      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });
  });

  describe('injectFrom', () => {
    test('Injects into the document containing the node', () => {
      const element: HTMLElement = document.createElement('div');
      document.body.appendChild(element);
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');
      const initialCount: number = document.adoptedStyleSheets.length;

      const undo: UndoFunction = injectableStyleSheet.injectFrom(element);

      expect(document.adoptedStyleSheets.length).toBe(initialCount + 1);

      undo();

      expect(document.adoptedStyleSheets.length).toBe(initialCount);
    });

    test('Injects into the shadow root containing the node', () => {
      const host: HTMLElement = document.createElement('div');
      document.body.appendChild(host);
      const shadowRoot: ShadowRoot = host.attachShadow({ mode: 'open' });
      const element: HTMLElement = document.createElement('span');
      shadowRoot.appendChild(element);
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('span { color: red; }');
      const initialDocumentCount: number = document.adoptedStyleSheets.length;
      const initialShadowRootCount: number = shadowRoot.adoptedStyleSheets.length;

      const undo: UndoFunction = injectableStyleSheet.injectFrom(element);

      expect(shadowRoot.adoptedStyleSheets.length).toBe(initialShadowRootCount + 1);
      expect(document.adoptedStyleSheets.length).toBe(initialDocumentCount);

      undo();

      expect(shadowRoot.adoptedStyleSheets.length).toBe(initialShadowRootCount);
    });

    test('Throws when the node is not connected to a document or a shadow root', () => {
      const element: HTMLElement = document.createElement('div');
      const injectableStyleSheet: InjectableStyleSheet =
        InjectableStyleSheet.parse('div { color: red; }');

      expect(() => injectableStyleSheet.injectFrom(element)).toThrow('Could not find container');
    });
  });
});
