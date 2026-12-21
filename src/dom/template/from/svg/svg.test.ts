import { describe, expect, test } from 'vitest';
import { svg } from './svg.ts';

describe('svg', () => {
  test('Generates the svg element described by the template string', () => {
    const node: Node = svg`<svg xmlns="http://www.w3.org/2000/svg"><circle r="1"/></svg>`;

    expect(node).toBeInstanceOf(SVGElement);
    expect((node as Element).namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect((node as Element).children[0].tagName).toBe('circle');
  });

  test('Preserves the case of camelCase SVG element names', () => {
    const node: Node = svg`
      <svg xmlns="http://www.w3.org/2000/svg">
        <linearGradient id="gradient"/>
        <clipPath id="clip"/>
      </svg>
    `;

    const [linearGradient, clipPath] = (node as Element).children;

    expect(linearGradient.tagName).toBe('linearGradient');
    expect(clipPath.tagName).toBe('clipPath');
  });
});
