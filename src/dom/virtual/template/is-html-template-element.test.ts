import { describe, expect, test } from 'vitest';
import { isHTMLTemplateElement } from './is-html-template-element.ts';

describe('isHTMLTemplateElement', () => {
  test('A template element is an HTMLTemplateElement', () => {
    expect(isHTMLTemplateElement(document.createElement('template'))).toBe(true);
  });

  test('A div is not an HTMLTemplateElement', () => {
    expect(isHTMLTemplateElement(document.createElement('div'))).toBe(false);
  });

  test('An SVG element is not an HTMLTemplateElement', () => {
    const svgElement: Element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    expect(isHTMLTemplateElement(svgElement)).toBe(false);
  });

  test('A template element of another namespace is not an HTMLTemplateElement', () => {
    const unknownTemplate: Element = document.createElementNS(null, 'template');
    expect(isHTMLTemplateElement(unknownTemplate)).toBe(false);
  });
});
