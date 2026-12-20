import { describe, expect, test } from 'vitest';
import { generateUnresolvedDOMTemplateFromSVG } from './generate-unresolved-dom-template-from-svg.ts';

describe('generateUnresolvedDOMTemplateFromSVG', () => {
  test('Generates a template rendering the svg element', () => {
    const node: Node = generateUnresolvedDOMTemplateFromSVG(
      '<svg xmlns="http://www.w3.org/2000/svg"><circle r="1"/></svg>',
    )(new Map());

    expect(node).toBeInstanceOf(SVGElement);
    expect((node as Element).namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect((node as Element).children.length).toBe(1);
    expect((node as Element).children[0].tagName).toBe('circle');
    expect((node as Element).children[0].namespaceURI).toBe('http://www.w3.org/2000/svg');
  });

  test('Throws when the content is not namespaced as SVG', () => {
    expect(() => generateUnresolvedDOMTemplateFromSVG('<foo/>')).toThrowError(
      'SVG must have a namespace of http://www.w3.org/2000/svg',
    );
  });
});
