import { describe, expect, test } from 'vitest';
import { text } from './text.ts';

describe('text', () => {
  test('Generates a text node from the template string', () => {
    const node: Node = text`hello`;

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello');
  });

  test('Merges the dynamic primitive values into the text', () => {
    const word: string = 'world';

    const node: Node = text`hello ${word}!`;

    expect(node).toBeInstanceOf(Text);
    expect((node as Text).data).toBe('hello world!');
  });

  test('Generates a fragment containing the dynamic nodes', () => {
    const element: HTMLElement = document.createElement('b');

    const node: Node = text`<b/> => ${element}`;

    expect(node).toBeInstanceOf(DocumentFragment);

    const fragment: DocumentFragment = node as DocumentFragment;

    expect(fragment.childNodes.length).toBe(2);
    expect(fragment.childNodes[0]).toBeInstanceOf(Text);
    expect((fragment.childNodes[0] as Text).data).toBe('<b/> => ');
    expect(fragment.childNodes[1]).toBe(element);
  });
});
