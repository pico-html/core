import { describe, expect, test } from 'vitest';
import { generatePreCookedTemplateFromNode } from './generate-pre-cooked-template-from-node.ts';

describe('generatePreCookedTemplateFromNode', () => {
  test('Generates a template for an element node', () => {
    const node: Node = generatePreCookedTemplateFromNode(document.createElement('div'))(new Map());

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as Element).namespaceURI).toBe('http://www.w3.org/1999/xhtml');
  });

  test('Generates a template for a text node', () => {
    const node: Node = generatePreCookedTemplateFromNode(document.createTextNode('hello'))(
      new Map(),
    );

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Generates a template reproducing the element children', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.appendChild(document.createTextNode('hello'));

    const node: Node = generatePreCookedTemplateFromNode(div)(new Map());

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as Element).firstChild).toBeInstanceOf(Text);
    expect(((node as Element).firstChild as Text).data).toBe('hello');
  });

  test('Generates a template for a comment node', () => {
    const node: Node = generatePreCookedTemplateFromNode(document.createComment('flag'))(new Map());

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('flag');
  });

  test('Throws for an unsupported node type', () => {
    expect(() => generatePreCookedTemplateFromNode(document.createDocumentFragment())).toThrowError(
      `Unsupported node type: ${Node.DOCUMENT_FRAGMENT_NODE}`,
    );
  });
});
