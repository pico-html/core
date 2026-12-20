import { describe, expect, test, vi } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../../../template-string.private/parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { generateDOMTemplateFromTemplateStrings } from './generate-dom-template-from-template-strings.ts';

function templateStrings(strings: readonly string[]): TemplateStringsArray {
  return Object.assign([...strings], { raw: [...strings] }) as TemplateStringsArray;
}

describe('generateDOMTemplateFromTemplateStrings', () => {
  test('Parses the replaced content once and renders it with the template values', () => {
    const parse = vi.fn(
      (content: string) =>
        (variables: ReadonlyMap<number, unknown>): Node =>
          document.createTextNode(`${content}|${variables.get(0)};${variables.get(1)}`),
    );
    const template = generateDOMTemplateFromTemplateStrings(parse);

    const node = template(templateStrings(['a', 'b', '']), 'x', 'y') as Text;

    const content = `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b${generatePlaceholderOfDynamicTemplateStringPartId(1)}`;

    expect(node.data).toBe(`${content}|x;y`);
    expect(parse).toHaveBeenCalledOnce();
    expect(parse).toHaveBeenCalledWith(content);
  });

  test('Caches the parsed template per template strings array', () => {
    const parse = vi.fn(
      (content: string) =>
        (variables: ReadonlyMap<number, unknown>): Node =>
          document.createTextNode(`${content}|${variables.get(0)}`),
    );
    const template = generateDOMTemplateFromTemplateStrings(parse);
    const parts = templateStrings(['a', 'b']);

    const first = template(parts, 'x') as Text;
    const second = template(parts, 'y') as Text;

    expect(parse).toHaveBeenCalledOnce();
    expect(first.data).toBe(`a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b|x`);
    expect(second.data).toBe(`a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b|y`);
  });

  test('Parses again for a different template strings array', () => {
    const parse = vi.fn((content: string) => (): Node => document.createTextNode(content));
    const template = generateDOMTemplateFromTemplateStrings(parse);

    template(templateStrings(['a']));
    template(templateStrings(['b']));

    expect(parse).toHaveBeenCalledTimes(2);
  });

  test('Supports no value', () => {
    const parse = vi.fn((content: string) => (): Node => document.createTextNode(content));
    const template = generateDOMTemplateFromTemplateStrings(parse);

    const node = template(templateStrings(['a'])) as Text;

    expect(node.data).toBe('a');
    expect(parse).toHaveBeenCalledWith('a');
  });
});
