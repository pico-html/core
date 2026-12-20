import { describe, expect, test, vi } from 'vitest';
import type { StyleTemplate } from '../../../../style/style-template/style-template.ts';
import { style } from './style.ts';

describe('style', () => {
  test('Applies each style template to the node in order', () => {
    const element: HTMLElement = document.createElement('div');
    const appliedTemplates: string[] = [];
    const first: StyleTemplate = {
      applyTo: vi.fn(() => {
        appliedTemplates.push('first');
      }),
    } as unknown as StyleTemplate;
    const second: StyleTemplate = {
      applyTo: vi.fn(() => {
        appliedTemplates.push('second');
      }),
    } as unknown as StyleTemplate;

    style(first, second)(element);

    expect(first.applyTo).toHaveBeenCalledExactlyOnceWith(element);
    expect(second.applyTo).toHaveBeenCalledExactlyOnceWith(element);
    expect(appliedTemplates).toEqual(['first', 'second']);
  });

  test('Throws when the node is not an HTMLElement', () => {
    const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const template: StyleTemplate = { applyTo: vi.fn() } as unknown as StyleTemplate;

    expect(() => style(template)(element)).toThrow('Node is not an HTMLElement.');
    expect(template.applyTo).not.toHaveBeenCalled();
  });
});
