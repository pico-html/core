import { signal } from '@xstd/signal';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { getFirstChild } from '../../../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generatePreCookedTemplateFromText } from './generate-pre-cooked-template-from-text.ts';

function listChildNodes(node: Node): Node[] {
  const children: Node[] = [];

  let child: Node | null = getFirstChild(node);
  while (child !== null) {
    children.push(child);
    child = getNextSibling(child);
  }

  return children;
}

describe('generatePreCookedTemplateFromText', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('Generates a static text node for an input without placeholder', () => {
    const node: Node = generatePreCookedTemplateFromText('hello')(new Map());

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Merges a primitive value into the static text', () => {
    const node: Node = generatePreCookedTemplateFromText(
      `hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}`,
    )(new Map([[0, 'world']]));

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello world');
  });

  test('Returns a reactive text node for a single signal value', () => {
    const value = signal('world');

    const node: Node = generatePreCookedTemplateFromText(
      generatePlaceholderOfDynamicTemplateStringPartId(0),
    )(new Map([[0, value]]));

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('world');

    value.set('pico');

    expect((node as Text).data).toBe('pico');
  });

  test('Returns the provided node for a single node value', () => {
    const element: Element = document.createElement('span');

    const node: Node = generatePreCookedTemplateFromText(
      generatePlaceholderOfDynamicTemplateStringPartId(0),
    )(new Map([[0, element]]));

    expect(node).toBe(element);
  });

  test('Generates a document fragment interleaving static texts and reactive nodes', () => {
    const value = signal('world');

    const node: Node = generatePreCookedTemplateFromText(
      `hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}!`,
    )(new Map([[0, value]]));

    expect(node).toBeInstanceOf(DocumentFragment);

    const children: readonly Node[] = listChildNodes(node);

    expect(children.length).toBe(3);
    expect(children[0]).toBeInstanceOf(Text);
    expect((children[0] as Text).data).toBe('hello ');
    expect(children[1]).toBeInstanceOf(Text);
    expect((children[1] as Text).data).toBe('world');
    expect(children[2]).toBeInstanceOf(Text);
    expect((children[2] as Text).data).toBe('!');

    value.set('pico');

    expect((children[1] as Text).data).toBe('pico');
  });

  test('Skips empty static parts in the generated document fragment', () => {
    const node: Node = generatePreCookedTemplateFromText(
      `${generatePlaceholderOfDynamicTemplateStringPartId(0)}${generatePlaceholderOfDynamicTemplateStringPartId(1)}`,
    )(
      new Map<number, unknown>([
        [0, signal('a')],
        [1, document.createElement('span')],
      ]),
    );

    expect(node).toBeInstanceOf(DocumentFragment);

    const children: readonly Node[] = listChildNodes(node);

    expect(children.length).toBe(2);
    expect(children[0]).toBeInstanceOf(Text);
    expect((children[0] as Text).data).toBe('a');
    expect(children[1]).toBeInstanceOf(HTMLSpanElement);
  });

  test('Throws for an unsupported value', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    expect(() =>
      generatePreCookedTemplateFromText(generatePlaceholderOfDynamicTemplateStringPartId(0))(
        new Map([[0, {}]]),
      ),
    ).toThrowError('Unsupported value type');
  });
});
