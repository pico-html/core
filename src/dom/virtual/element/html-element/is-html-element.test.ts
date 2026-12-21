import { describe, expect, test } from 'vitest';
import { isHTMLElement } from './is-html-element.ts';

describe('isHTMLElement', () => {
  test('A div is an HTMLElement', () => {
    expect(isHTMLElement(document.createElement('div'))).toBe(true);
  });

  test('An SVG element is not an HTMLElement', () => {
    const svgElement: Element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expect(isHTMLElement(svgElement)).toBe(false);
  });

  test('A Text is not an HTMLElement', () => {
    expect(isHTMLElement(new Text())).toBe(false);
  });
});
