import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generateUnresolvedDOMTemplateFromHTML } from './generate-unresolved-dom-template-from-html.ts';

function listChildNodes(node: Node): Node[] {
  const children: Node[] = [];

  let child: Node | null = getFirstChild(node);
  while (child !== null) {
    children.push(child);
    child = getNextSibling(child);
  }

  return children;
}

describe('generateUnresolvedDOMTemplateFromHTML', () => {
  test('Generates a template rendering the body element', () => {
    const node: Node = generateUnresolvedDOMTemplateFromHTML('<div>hello</div>')(new Map());

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as HTMLDivElement).firstChild).toBeInstanceOf(Text);
    expect((node as HTMLDivElement).textContent).toBe('hello');
  });

  test('Generates a template resolving the dynamic values', () => {
    const node: Node = generateUnresolvedDOMTemplateFromHTML(
      `<div>hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}</div>`,
    )(new Map([[0, 'world']]));

    expect(node).toBeInstanceOf(HTMLDivElement);
    expect((node as HTMLDivElement).textContent).toBe('hello world');
  });

  test('Generates a fragment for multiple root elements', () => {
    const node: Node = generateUnresolvedDOMTemplateFromHTML('<span>a</span><b>c</b>')(new Map());

    expect(node).toBeInstanceOf(Fragment);

    const children: readonly Node[] = listChildNodes(node);

    expect(children.length).toBe(2);
    expect(children[0]).toBeInstanceOf(HTMLSpanElement);
    expect(children[0].textContent).toBe('a');
    expect(children[1]).toBeInstanceOf(HTMLElement);
  });

  test('Generates a template for comments', () => {
    const node: Node = generateUnresolvedDOMTemplateFromHTML('<!-- flag -->')(new Map());

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe(' flag ');
  });
});
