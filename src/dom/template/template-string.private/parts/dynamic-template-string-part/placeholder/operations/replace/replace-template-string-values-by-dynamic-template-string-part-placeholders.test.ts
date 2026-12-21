import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders } from './replace-template-string-values-by-dynamic-template-string-part-placeholders.ts';

function templateStrings(strings: readonly string[]): TemplateStringsArray {
  return Object.assign([...strings], { raw: [...strings] }) as TemplateStringsArray;
}

describe('replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders', () => {
  test('Returns the static content as is for no value', () => {
    expect(
      replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(
        templateStrings(['<div></div>']),
        [],
      ),
    ).toBe('<div></div>');
  });

  test('Interleaves the static parts with the placeholder of each value', () => {
    expect(
      replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(
        templateStrings(['<div>', '</div>']),
        ['hello'],
      ),
    ).toBe(`<div>${generatePlaceholderOfDynamicTemplateStringPartId(0)}</div>`);
  });

  test('Supports multiple values, keeping their order', () => {
    expect(
      replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(
        templateStrings(['a', 'b', 'c']),
        [0, 1],
      ),
    ).toBe(
      `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b${generatePlaceholderOfDynamicTemplateStringPartId(1)}c`,
    );
  });

  test('Supports empty static parts', () => {
    expect(
      replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(
        templateStrings(['', '', '']),
        ['x', 'y'],
      ),
    ).toBe(
      generatePlaceholderOfDynamicTemplateStringPartId(0) +
        generatePlaceholderOfDynamicTemplateStringPartId(1),
    );
  });
});
