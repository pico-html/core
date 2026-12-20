import { describe, expect, test } from 'vitest';
import { getDynamicTemplateStringPartValue } from './get-dynamic-template-string-part-value.ts';

describe('getDynamicTemplateStringPartValue', () => {
  test('Returns the value associated with the id', () => {
    const variables: ReadonlyMap<number, unknown> = new Map([
      [0, 'a'],
      [1, 'b'],
    ]);

    expect(getDynamicTemplateStringPartValue(variables, 1)).toBe('b');
  });

  test('Returns undefined when the associated value is undefined', () => {
    const variables: ReadonlyMap<number, unknown> = new Map([[0, undefined]]);

    expect(getDynamicTemplateStringPartValue(variables, 0)).toBeUndefined();
  });

  test('Throws when the id does not exist', () => {
    expect((): unknown => getDynamicTemplateStringPartValue(new Map(), 3)).toThrowError(
      'Template key with id 3 does not exist.',
    );
  });
});
