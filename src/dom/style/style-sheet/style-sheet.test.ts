import { describe, expect, test } from 'vitest';
import { styleSheet } from './style-sheet.ts';

describe('styleSheet', () => {
  test('Creates a CSSStyleSheet containing the provided CSS rules', () => {
    const sheet: CSSStyleSheet = styleSheet('div { color: red; } span { color: blue; }');

    expect(sheet).toBeInstanceOf(CSSStyleSheet);
    expect(sheet.cssRules.length).toBe(2);
    expect((sheet.cssRules[0] as CSSStyleRule).cssText).toBe('div { color: red; }');
    expect((sheet.cssRules[1] as CSSStyleRule).cssText).toBe('span { color: blue; }');
  });

  test('Forwards the options to the created CSSStyleSheet', () => {
    const sheet: CSSStyleSheet = styleSheet('div { color: red; }', { disabled: true });

    expect(sheet.disabled).toBe(true);
  });
});
