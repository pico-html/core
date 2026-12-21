import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generateUnresolvedDOMTemplateFromElement } from './generate-unresolved-dom-template-from-element.ts';

describe('generateUnresolvedDOMTemplateFromElement', () => {
  test('Generates a template creating an element of the same namespace and tag name', () => {
    const node: Node = generateUnresolvedDOMTemplateFromElement(document.createElement('div'))(
      new Map(),
    );

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as Element).tagName).toBe('DIV');
    expect((node as Element).namespaceURI).toBe('http://www.w3.org/1999/xhtml');
  });

  test('Generates a template reproducing the static attributes', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.setAttribute('title', 'hello');

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map());

    expect((node as Element).getAttribute('title')).toBe('hello');
  });

  test('Generates a template resolving the dynamic attributes', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.setAttribute('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0));

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map([[0, 'world']]));

    expect((node as Element).getAttribute('data-x')).toBe('world');
  });

  test('Generates a template with a reactive attribute value', () => {
    const value = signal('world');

    const div: HTMLDivElement = document.createElement('div');
    div.setAttribute('data-x', generatePlaceholderOfDynamicTemplateStringPartId(0));

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(
      new Map<number, unknown>([[0, value]]),
    );

    expect((node as Element).getAttribute('data-x')).toBe('world');

    value.set('pico');

    expect((node as Element).getAttribute('data-x')).toBe('pico');
  });

  test('Handles the "is" attribute separately', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.setAttribute('is', 'my-element');

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map());

    expect(node).toBeInstanceOf(HTMLDivElement);
    // happy-dom does not reflect the `is` option as an attribute,
    // the assertion ensures the attribute was not copied as a regular one
    expect((node as Element).hasAttribute('is')).toBe(false);
  });

  test('Generates a template reproducing the children', () => {
    const div: HTMLDivElement = document.createElement('div');
    const span: HTMLSpanElement = document.createElement('span');
    span.appendChild(document.createTextNode('hello'));
    div.appendChild(span);
    div.appendChild(document.createTextNode('world'));

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map());

    expect((node as Element).children.length).toBe(1);
    expect((node as Element).children[0]).toBeInstanceOf(HTMLSpanElement);
    expect((node as Element).textContent).toBe('helloworld');
  });

  test('Reproduces the comment children', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.appendChild(document.createComment('flag'));

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map());

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as Element).childNodes.length).toBe(1);
    expect((node as Element).childNodes[0]).toBeInstanceOf(Comment);
    expect(((node as Element).childNodes[0] as Comment).data).toBe('flag');
  });

  test('Generates a template reproducing the content of a nested template', () => {
    const template: HTMLTemplateElement = document.createElement('template');
    template.innerHTML = '<span>hello</span>';
    const div: HTMLDivElement = document.createElement('div');
    div.appendChild(template);

    const node: Node = generateUnresolvedDOMTemplateFromElement(div)(new Map());

    const nestedTemplate: HTMLTemplateElement = (node as Element)
      .children[0] as HTMLTemplateElement;
    expect(nestedTemplate).toBeInstanceOf(HTMLTemplateElement);
    // the reproduced children land inside the template content, not as direct children
    expect(nestedTemplate.content.textContent).toBe('hello');
    expect(nestedTemplate.childNodes.length).toBe(0);
  });

  test('Generates a template reproducing the namespaced attributes', () => {
    const text: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttributeNS('http://www.w3.org/XML/1998/namespace', 'xml:space', 'preserve');

    const node: Node = generateUnresolvedDOMTemplateFromElement(text)(new Map());

    expect((node as Element).getAttributeNS('http://www.w3.org/XML/1998/namespace', 'space')).toBe(
      'preserve',
    );
    expect((node as Element).getAttribute('xml:space')).toBe('preserve');
  });

  test('Generates a template with a reactive namespaced attribute value', () => {
    const value = signal('preserve');

    const text: Element = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttributeNS(
      'http://www.w3.org/XML/1998/namespace',
      'xml:space',
      generatePlaceholderOfDynamicTemplateStringPartId(0),
    );

    const node: Node = generateUnresolvedDOMTemplateFromElement(text)(
      new Map<number, unknown>([[0, value]]),
    );

    expect((node as Element).getAttributeNS('http://www.w3.org/XML/1998/namespace', 'space')).toBe(
      'preserve',
    );

    value.set('default');

    expect((node as Element).getAttributeNS('http://www.w3.org/XML/1998/namespace', 'space')).toBe(
      'default',
    );
  });
});
