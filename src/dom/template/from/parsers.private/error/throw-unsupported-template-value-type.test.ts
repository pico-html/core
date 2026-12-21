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

  test('Does not log the rejected value to the console', () => {
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    expect(() => throwUnsupportedTemplateValueType({ token: 'secret' })).toThrowError(
      'Unsupported value type',
    );

    expect(logSpy).not.toHaveBeenCalled();
  });

  test('Attaches the rejected value as the error cause', () => {
    const value = { token: 'secret' };

    let thrown: unknown;
    try {
      throwUnsupportedTemplateValueType(value);
    } catch (error) {
      thrown = error;
    }

    expect(thrown).toBeInstanceOf(Error);
    expect((thrown as Error).message).toBe('Unsupported value type');
    expect((thrown as Error).cause).toBe(value);
  });
});
