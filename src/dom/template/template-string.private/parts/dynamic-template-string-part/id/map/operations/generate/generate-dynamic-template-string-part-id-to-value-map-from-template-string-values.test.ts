import { describe, expect, test } from 'vitest';
import { generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues } from './generate-dynamic-template-string-part-id-to-value-map-from-template-string-values.ts';

describe('generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues', () => {
  test('Maps each value to its index', () => {
    expect(
      generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues(['a', 'b', 'c']),
    ).toEqual(
      new Map([
        [0, 'a'],
        [1, 'b'],
        [2, 'c'],
      ]),
    );
  });

  test('Supports any value type, including undefined', () => {
    const variables = generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues([
      undefined,
      null,
      0,
    ]);

    expect(variables.has(0)).toBe(true);
    expect(variables.get(0)).toBeUndefined();
    expect(variables.get(1)).toBeNull();
    expect(variables.get(2)).toBe(0);
  });

  test('Returns an empty map for no values', () => {
    expect(generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues([]).size).toBe(0);
  });
});
