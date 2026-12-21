import { describe, expect, test, vi } from 'vitest';
import { getAttributeNS } from '../get-attribute-ns/get-attribute-ns.ts';
import { getAttribute } from '../get-attribute/get-attribute.ts';
import { setAttributeNS } from './set-attribute-ns.ts';

const XML_NAMESPACE: string = 'http://www.w3.org/XML/1998/namespace';

describe('setAttributeNS', () => {
  describe('With a new attribute', () => {
    test('Sets the attribute in the provided namespace', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');

      expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe('preserve');
    });

    test('Sets an empty string attribute', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', '');

      expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe('');
    });

    test('Uses the native setAttributeNS', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      const setAttributeNSSpy = vi.spyOn(element, 'setAttributeNS');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');

      expect(setAttributeNSSpy).toHaveBeenCalledExactlyOnceWith(
        XML_NAMESPACE,
        'xml:space',
        'preserve',
      );
    });

    test('Falls back to the plain setAttribute with a null namespace', () => {
      const element: Element = document.createElement('div');
      const setAttributeSpy = vi.spyOn(element, 'setAttribute');
      const setAttributeNSSpy = vi.spyOn(element, 'setAttributeNS');

      setAttributeNS(element, null, 'key', 'value');

      expect(setAttributeSpy).toHaveBeenCalledExactlyOnceWith('key', 'value');
      expect(setAttributeNSSpy).not.toHaveBeenCalled();
      expect(getAttribute(element, 'key')).toBe('value');
    });
  });

  describe('With an existing attribute', () => {
    test('Does nothing when the value is unchanged', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');
      const setAttributeNSSpy = vi.spyOn(element, 'setAttributeNS');
      const removeAttributeNSSpy = vi.spyOn(element, 'removeAttributeNS');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');

      expect(setAttributeNSSpy).not.toHaveBeenCalled();
      expect(removeAttributeNSSpy).not.toHaveBeenCalled();
    });

    test('Updates the attribute when the value changed', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'default');

      expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe('default');
    });

    test('Removes the attribute with a null value', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      setAttributeNS(element, XML_NAMESPACE, 'xml:space', 'preserve');

      setAttributeNS(element, XML_NAMESPACE, 'xml:space', null);

      expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe(null);
    });

    test('Does nothing when removing an already absent attribute', () => {
      const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');

      expect((): void => {
        setAttributeNS(element, XML_NAMESPACE, 'xml:space', null);
      }).not.toThrow();
      expect(getAttributeNS(element, XML_NAMESPACE, 'space')).toBe(null);
    });
  });
});
