import { describe, expect, test, vi } from 'vitest';
import { getAttribute } from '../get-attribute/get-attribute.ts';
import { setAttribute } from './set-attribute.ts';

describe('setAttribute', () => {
  describe('With a new attribute', () => {
    test('Sets the attribute', () => {
      const element: Element = document.createElement('div');

      setAttribute(element, 'key', 'value');

      expect(getAttribute(element, 'key')).toBe('value');
    });

    test('Sets an empty string attribute', () => {
      const element: Element = document.createElement('div');

      setAttribute(element, 'key', '');

      expect(getAttribute(element, 'key')).toBe('');
    });

    test('Uses the native setAttribute', () => {
      const element: Element = document.createElement('div');
      const setAttributeSpy = vi.spyOn(element, 'setAttribute');

      setAttribute(element, 'key', 'value');

      expect(setAttributeSpy).toHaveBeenCalledExactlyOnceWith('key', 'value');
    });
  });

  describe('With an existing attribute', () => {
    test('Does nothing when the value is unchanged', () => {
      const element: Element = document.createElement('div');
      element.setAttribute('key', 'value');
      const setAttributeSpy = vi.spyOn(element, 'setAttribute');
      const removeAttributeSpy = vi.spyOn(element, 'removeAttribute');

      setAttribute(element, 'key', 'value');

      expect(setAttributeSpy).not.toHaveBeenCalled();
      expect(removeAttributeSpy).not.toHaveBeenCalled();
      expect(getAttribute(element, 'key')).toBe('value');
    });

    test('Updates the attribute when the value differs', () => {
      const element: Element = document.createElement('div');
      element.setAttribute('key', 'old');

      setAttribute(element, 'key', 'new');

      expect(getAttribute(element, 'key')).toBe('new');
    });
  });

  describe('With null', () => {
    test('Removes the attribute', () => {
      const element: Element = document.createElement('div');
      element.setAttribute('key', 'value');

      setAttribute(element, 'key', null);

      expect(element.hasAttribute('key')).toBe(false);
    });

    test('Uses the native removeAttribute', () => {
      const element: Element = document.createElement('div');
      element.setAttribute('key', 'value');
      const removeAttributeSpy = vi.spyOn(element, 'removeAttribute');

      setAttribute(element, 'key', null);

      expect(removeAttributeSpy).toHaveBeenCalledExactlyOnceWith('key');
    });

    test('Does nothing when the attribute is already missing', () => {
      const element: Element = document.createElement('div');
      const removeAttributeSpy = vi.spyOn(element, 'removeAttribute');

      setAttribute(element, 'key', null);

      expect(removeAttributeSpy).not.toHaveBeenCalled();
    });
  });
});
