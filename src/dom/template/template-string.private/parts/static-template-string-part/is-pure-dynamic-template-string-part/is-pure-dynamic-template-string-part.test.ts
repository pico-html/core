import { describe, expect, test } from 'vitest';
import { isPureDynamicTemplateStringPart } from './is-pure-dynamic-template-string-part.ts';

describe('isPureDynamicTemplateStringPart', () => {
  test('Two empty static parts is pure dynamic', () => {
    expect(isPureDynamicTemplateStringPart(['', ''])).toBe(true);
  });

  test('A non-empty last static part is not pure dynamic', () => {
    expect(isPureDynamicTemplateStringPart(['', 'b'])).toBe(false);
  });

  test('A non-empty first static part is not pure dynamic', () => {
    expect(isPureDynamicTemplateStringPart(['a', ''])).toBe(false);
  });

  test('A single static part is not pure dynamic', () => {
    expect(isPureDynamicTemplateStringPart([''])).toBe(false);
  });

  test('Three static parts are not pure dynamic', () => {
    expect(isPureDynamicTemplateStringPart(['', '', ''])).toBe(false);
  });
});
