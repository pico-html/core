import { afterEach, describe, expect, test, vi } from 'vitest';
import { throwUnsupportedTemplateValueType } from './throw-unsupported-template-value-type.ts';

describe('throwUnsupportedTemplateValueType', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('Throws an "Unsupported value type" error', () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});

    expect(() => throwUnsupportedTemplateValueType(Symbol('test'))).toThrowError(
      'Unsupported value type',
    );
  });
});
