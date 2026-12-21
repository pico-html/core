import { describe, expect, test, vi } from 'vitest';
import type { ElementReferenceHook } from '../../element-reference-hook.ts';
import { refs } from './refs.ts';

describe('refs', () => {
  test('Calls each hook in order with the node', () => {
    const element: Element = document.createElement('div');
    const callOrder: string[] = [];
    const first: ElementReferenceHook = vi.fn(() => {
      callOrder.push('first');
    });
    const second: ElementReferenceHook = vi.fn(() => {
      callOrder.push('second');
    });

    refs(first, second)(element);

    expect(first).toHaveBeenCalledExactlyOnceWith(element);
    expect(second).toHaveBeenCalledExactlyOnceWith(element);
    expect(callOrder).toEqual(['first', 'second']);
  });

  test('Returns a hook that does nothing when no hook is provided', () => {
    const element: Element = document.createElement('div');

    expect(() => refs()(element)).not.toThrow();
  });
});
