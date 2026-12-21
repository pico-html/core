import { describe, expect, test } from 'vitest';
import { isPureStaticTemplateStringPart } from './is-pure-static-template-string-part.ts';

describe('isPureStaticTemplateStringPart', () => {
  test('A single static part is pure static', () => {
    expect(isPureStaticTemplateStringPart(['<div>'])).toBe(true);
  });

  test('A single empty static part is pure static', () => {
    expect(isPureStaticTemplateStringPart([''])).toBe(true);
  });

  test('Two static parts are not pure static', () => {
    expect(isPureStaticTemplateStringPart(['', ''])).toBe(false);
  });

  test('No static part is not pure static', () => {
    expect(isPureStaticTemplateStringPart([])).toBe(false);
  });
});
