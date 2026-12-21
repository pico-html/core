import { describe, expect, test, vi } from 'vitest';
import { htmlElementReferenceHook } from './html-element-reference-hook.ts';

describe('htmlElementReferenceHook', () => {
  test('Calls the hook with the node when it is an HTMLElement', () => {
    const element: HTMLElement = document.createElement('div');
    const hook = vi.fn();

    htmlElementReferenceHook(hook)(element);

    expect(hook).toHaveBeenCalledExactlyOnceWith(element);
  });

  test('Throws when the node is not an HTMLElement', () => {
    const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const hook = vi.fn();

    expect(() => htmlElementReferenceHook(hook)(element)).toThrow('Node is not an HTMLElement.');
    expect(hook).not.toHaveBeenCalled();
  });
});
