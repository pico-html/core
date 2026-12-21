import { describe, expect, test } from 'vitest';
import { getAttributeNS } from './get-attribute-ns.ts';

const XML_NAMESPACE: string = 'http://www.w3.org/XML/1998/namespace';

describe('getAttributeNS', () => {
  test('Returns the value of the attribute in the provided namespace', () => {
    const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    element.setAttributeNS(XML_NAMESPACE, 'xml:space', 'preserve');

    expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe('preserve');
  });

  test('Returns null when the attribute is absent', () => {
    const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');

    expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe(null);
  });

  test('Returns null when the attribute exists in another namespace', () => {
    const element: Element = document.createElement('div');
    element.setAttribute('xml:space', 'preserve');

    expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe(null);
  });
});
