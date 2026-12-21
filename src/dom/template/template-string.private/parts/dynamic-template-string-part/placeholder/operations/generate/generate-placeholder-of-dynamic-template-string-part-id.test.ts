import { describe, expect, test } from 'vitest';
import { generatePlaceholderOfDynamicTemplateStringPartId } from './generate-placeholder-of-dynamic-template-string-part-id.ts';

describe('generatePlaceholderOfDynamicTemplateStringPartId', () => {
  test('Generates the placeholder of the id 0', () => {
    expect(generatePlaceholderOfDynamicTemplateStringPartId(0)).toBe(
      '__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_0__',
    );
  });

  test('Generates the placeholder of a non-zero id', () => {
    expect(generatePlaceholderOfDynamicTemplateStringPartId(42)).toBe(
      '__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_42__',
    );
  });
});
