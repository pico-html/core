import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from '../parts/dynamic-template-string-part/placeholder/operations/generate/generate-placeholder-of-dynamic-template-string-part-id.ts';
import { extractStaticAndDynamicPartsOfTemplateString } from './extract-static-and-dynamic-parts-of-template-string.ts';

describe('extractStaticAndDynamicPartsOfTemplateString', () => {
  test('Extracts nothing from an input without placeholder', () => {
    expect(extractStaticAndDynamicPartsOfTemplateString('<div></div>')).toEqual({
      staticParts: ['<div></div>'],
      ids: [],
    });
  });

  test('Extracts the id of a placeholder in the middle of the input', () => {
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        `<div>${generatePlaceholderOfDynamicTemplateStringPartId(0)}</div>`,
      ),
    ).toEqual({
      staticParts: ['<div>', '</div>'],
      ids: [0],
    });
  });

  test('Extracts a placeholder at the start and at the end of the input', () => {
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        `${generatePlaceholderOfDynamicTemplateStringPartId(12)}end`,
      ),
    ).toEqual({
      staticParts: ['', 'end'],
      ids: [12],
    });
  });

  test('Extracts multiple placeholders, keeping their order', () => {
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        [
          generatePlaceholderOfDynamicTemplateStringPartId(3),
          generatePlaceholderOfDynamicTemplateStringPartId(1),
          generatePlaceholderOfDynamicTemplateStringPartId(2),
        ].join(' '),
      ),
    ).toEqual({
      staticParts: ['', ' ', ' ', ''],
      ids: [3, 1, 2],
    });
  });

  test('Supports adjacent placeholders', () => {
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        generatePlaceholderOfDynamicTemplateStringPartId(0) +
          generatePlaceholderOfDynamicTemplateStringPartId(1),
      ),
    ).toEqual({
      staticParts: ['', '', ''],
      ids: [0, 1],
    });
  });

  test('Ignores placeholder-like text with a malformed id', () => {
    // "a" is not a valid id, the generator cannot produce such a placeholder
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        '__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_a__',
      ),
    ).toEqual({
      staticParts: ['__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_a__'],
      ids: [],
    });
  });

  test('Is reusable across calls, even with a shorter input', () => {
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        `a${generatePlaceholderOfDynamicTemplateStringPartId(0)}b`,
      ),
    ).toEqual({
      staticParts: ['a', 'b'],
      ids: [0],
    });

    // the shared regexp lastIndex is reset, else this second call would miss the placeholder
    expect(
      extractStaticAndDynamicPartsOfTemplateString(
        generatePlaceholderOfDynamicTemplateStringPartId(0),
      ),
    ).toEqual({
      staticParts: ['', ''],
      ids: [0],
    });
  });
});
