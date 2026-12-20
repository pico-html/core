import { describe, expect, test } from 'vitest';
import { isShadowRoot } from './is-shadow-root.ts';

describe('isShadowRoot', () => {
  test('An attached ShadowRoot is a shadow root', () => {
    const element: Element = document.createElement('div');
    const shadowRoot: ShadowRoot = element.attachShadow({ mode: 'open' });

    expect(isShadowRoot(shadowRoot)).toBe(true);
  });

  test('An Element is not a shadow root', () => {
    expect(isShadowRoot(document.createElement('div'))).toBe(false);
  });

  test('A Document is not a shadow root', () => {
    expect(isShadowRoot(document)).toBe(false);
  });
});
