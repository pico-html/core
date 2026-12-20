import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../../../../virtual/fragment/fragment.ts';
import { getFirstChild } from '../../../../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { generatePreCookedTemplateFromChildNodes } from './generate-pre-cooked-template-from-child-nodes.ts';

function listChildNodes(node: Node): Node[] {
  const children: Node[] = [];

  let child: Node | null = getFirstChild(node);
  while (child !== null) {
    children.push(child);
    child = getNextSibling(child);
  }

  return children;
}

describe('generatePreCookedTemplateFromChildNodes', () => {
  test('Returns the generated node of the only child', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.appendChild(document.createTextNode('hello'));

    const node: Node = generatePreCookedTemplateFromChildNodes(div)(new Map());

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Generates a fragment containing all children', () => {
    const div: HTMLDivElement = document.createElement('div');
    div.appendChild(document.createElement('span'));
    div.appendChild(document.createElement('b'));

    const node: Node = generatePreCookedTemplateFromChildNodes(div)(new Map());

    expect(node).toBeInstanceOf(Fragment);

    const children: readonly Node[] = listChildNodes(node);

    expect(children.length).toBe(2);
    expect(children[0]).toBeInstanceOf(HTMLSpanElement);
    expect(children[1]).toBeInstanceOf(HTMLElement);
  });

  test('Generates an empty fragment for a node without children', () => {
    const node: Node = generatePreCookedTemplateFromChildNodes(document.createElement('div'))(
      new Map(),
    );

    expect(node).toBeInstanceOf(Fragment);
    expect(listChildNodes(node).length).toBe(0);
  });
});
