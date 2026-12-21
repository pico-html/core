import { signal } from '@xstd/signal';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generatePreCookedAttributeTemplateFromAttr } from './generate-pre-cooked-attribute-template-from-attr.ts';

function createAttr(name: string, value: string): Attr {
  const attr: Attr = document.createAttribute(name);
  attr.value = value;
  return attr;
}

function createVariables(
  ...entries: readonly (readonly [number, unknown])[]
): ReadonlyMap<number, unknown> {
  return new Map<number, unknown>(entries);
}

describe('generatePreCookedAttributeTemplateFromAttr', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('Throws for the "is" attribute', () => {
    expect(() =>
      generatePreCookedAttributeTemplateFromAttr(createAttr('is', 'my-element')),
    ).toThrowError('"is" attribute must be handled directly by the element.');
  });

  describe('directive attributes', () => {
    test('Invokes the ElementReferenceHook for #ref', () => {
      const hook = vi.fn();
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('#ref', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, hook]), element);

      expect(hook).toHaveBeenCalledOnce();
      expect(hook).toHaveBeenCalledWith(element);
    });

    test('Throws for a non-hook #ref value', () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('#ref', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      expect(() =>
        template(createVariables([0, 'hello']), document.createElement('div')),
      ).toThrowError('Expected ElementReferenceHook as #ref value.');
    });

    test('Sets the static properties for #props', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('#props', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, { title: 'hello', lang: 'en' }]), element);

      expect(element.title).toBe('hello');
      expect(element.lang).toBe('en');
    });

    test('Sets reactive properties for #props', () => {
      const title = signal('hello');

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('#props', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, { title }]), element);

      expect(element.title).toBe('hello');

      title.set('world');

      expect(element.title).toBe('world');
    });

    test('Throws for a non-record #props value', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('#props', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      expect(() => template(createVariables([0, 42]), document.createElement('div'))).toThrowError(
        'Expected Records<string, unknown> as #props value.',
      );
    });

    test('Throws for an unknown directive attribute', () => {
      expect(() =>
        generatePreCookedAttributeTemplateFromAttr(
          createAttr('#unknown', generatePlaceholderOfDynamicTemplateStringPartId(0)),
        ),
      ).toThrowError('Unknown directive attribute: "#unknown"');
    });

    test('Throws for a directive attribute without a pure template value', () => {
      expect(() =>
        generatePreCookedAttributeTemplateFromAttr(
          createAttr('#ref', `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}`),
        ),
      ).toThrowError('Directive attribute "#ref" must reference a template value.');
    });
  });

  describe('static attributes', () => {
    test('Sets the attribute with its static value', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(createAttr('title', 'hello'));
      const element: HTMLDivElement = document.createElement('div');

      template(new Map(), element);

      expect(element.getAttribute('title')).toBe('hello');
    });

    test('Sets a static event listener attribute like a regular attribute', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('onclick', 'return false'),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(new Map(), element);

      expect(element.getAttribute('onclick')).toBe('return false');
    });
  });

  describe('event listener attributes', () => {
    test('Adds an event listener for a function value', () => {
      const onClick = vi.fn();

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('onclick', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, onClick]), element);

      element.click();

      expect(onClick).toHaveBeenCalledOnce();
    });

    test('Throws for a non-function event listener value', () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('onclick', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      expect(() => template(createVariables([0, 42]), document.createElement('div'))).toThrowError(
        'Unsupported value type',
      );
    });

    test('Throws for an event listener attribute without a pure template value', () => {
      expect(() =>
        generatePreCookedAttributeTemplateFromAttr(
          createAttr('onclick', `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}`),
        ),
      ).toThrowError('EventListener attribute "onclick" must reference a template value.');
    });
  });

  describe('pure template attributes', () => {
    test('Sets no attribute for null, undefined and false values', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      for (const value of [null, undefined, false]) {
        const element: HTMLDivElement = document.createElement('div');

        template(createVariables([0, value]), element);

        expect(element.hasAttribute('data-x')).toBe(false);
      }
    });

    test('Sets an empty attribute for the true value', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, true]), element);

      expect(element.getAttribute('data-x')).toBe('');
    });

    test('Sets the stringified value for other primitive values', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      for (const [value, expected] of [
        [42, '42'],
        ['hello', 'hello'],
        [0, '0'],
      ] as const) {
        const element: HTMLDivElement = document.createElement('div');

        template(createVariables([0, value]), element);

        expect(element.getAttribute('data-x')).toBe(expected);
      }
    });

    test('Sets a reactive attribute for a signal value', () => {
      const value = signal<string | boolean>('hello');

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, value]), element);

      expect(element.getAttribute('data-x')).toBe('hello');

      value.set('world');
      expect(element.getAttribute('data-x')).toBe('world');

      value.set(false);
      expect(element.hasAttribute('data-x')).toBe(false);

      value.set(true);
      expect(element.getAttribute('data-x')).toBe('');

      value.set('back');
      expect(element.getAttribute('data-x')).toBe('back');
    });

    test('Throws for an unsupported value', () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0)),
      );

      expect(() => template(createVariables([0, {}]), document.createElement('div'))).toThrowError(
        'Unsupported value type',
      );
    });
  });

  describe('impure template attributes', () => {
    test('Sets a static attribute when all values are primitives', () => {
      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr(
          'data-x',
          `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b${generatePlaceholderOfDynamicTemplateStringPartId(1)}c`,
        ),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, 'x'], [1, 'y']), element);

      expect(element.getAttribute('data-x')).toBe('axbyc');
    });

    test('Throws for null, undefined and boolean primitive values', () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}`),
      );

      for (const value of [null, undefined, false, true]) {
        expect(() =>
          template(createVariables([0, value]), document.createElement('div')),
        ).toThrowError('Unsupported value type');
      }
    });

    test('Throws for an unsupported non-signal value', () => {
      vi.spyOn(console, 'log').mockImplementation(() => {});

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr('data-x', `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}`),
      );

      expect(() => template(createVariables([0, {}]), document.createElement('div'))).toThrowError(
        'Unsupported value type',
      );
    });

    test('Sets a reactive concatenated attribute for signal values', () => {
      const first = signal('x');
      const second = signal('y');

      const template = generatePreCookedAttributeTemplateFromAttr(
        createAttr(
          'data-x',
          `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b${generatePlaceholderOfDynamicTemplateStringPartId(1)}c`,
        ),
      );
      const element: HTMLDivElement = document.createElement('div');

      template(createVariables([0, first], [1, second]), element);

      expect(element.getAttribute('data-x')).toBe('axbyc');

      first.set('X');

      expect(element.getAttribute('data-x')).toBe('aXbyc');

      second.set('Y');

      expect(element.getAttribute('data-x')).toBe('aXbYc');
    });
  });
});
