import { signal } from '@xstd/signal';
import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generatePreCookedTemplateFromCommentText } from './generate-pre-cooked-template-from-comment-text.ts';

describe('generatePreCookedTemplateFromCommentText', () => {
  test('Generates a static comment node for an input without placeholder', () => {
    const node: Node = generatePreCookedTemplateFromCommentText('hello')(new Map());

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('hello');
  });

  test('Merges a primitive value into the static comment', () => {
    const node: Node = generatePreCookedTemplateFromCommentText(
      `hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}`,
    )(new Map([[0, 'world']]));

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('hello world');
  });

  test('Merges every value when they are all primitives', () => {
    const node: Node = generatePreCookedTemplateFromCommentText(
      `${generatePlaceholderOfDynamicTemplateStringPartId(0)}-${generatePlaceholderOfDynamicTemplateStringPartId(1)}`,
    )(
      new Map<number, unknown>([
        [0, 'a'],
        [1, 'b'],
      ]),
    );

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('a-b');
  });

  test('Returns a reactive comment node for a single signal value', () => {
    const value = signal('world');

    const node: Node = generatePreCookedTemplateFromCommentText(
      generatePlaceholderOfDynamicTemplateStringPartId(0),
    )(new Map([[0, value]]));

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('world');

    value.set('pico');

    expect((node as Comment).data).toBe('pico');
  });

  test('Builds a single reactive comment node from mixed static parts and signals', () => {
    const value = signal('world');

    const node: Node = generatePreCookedTemplateFromCommentText(
      `hello ${generatePlaceholderOfDynamicTemplateStringPartId(0)}!`,
    )(new Map([[0, value]]));

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('hello world!');

    value.set('pico');

    expect((node as Comment).data).toBe('hello pico!');
  });

  test('Builds a reactive comment node from multiple signals', () => {
    const first = signal('a');
    const second = signal('b');

    const node: Node = generatePreCookedTemplateFromCommentText(
      `${generatePlaceholderOfDynamicTemplateStringPartId(0)}-${generatePlaceholderOfDynamicTemplateStringPartId(1)}`,
    )(
      new Map<number, unknown>([
        [0, first],
        [1, second],
      ]),
    );

    expect(node).toBeInstanceOf(Comment);
    expect((node as Comment).data).toBe('a-b');

    first.set('x');
    second.set('y');

    expect((node as Comment).data).toBe('x-y');
  });

  test('Throws for an unsupported value', () => {
    expect(() =>
      generatePreCookedTemplateFromCommentText(generatePlaceholderOfDynamicTemplateStringPartId(0))(
        new Map([[0, {}]]),
      ),
    ).toThrowError('Unsupported value type');
  });
});
