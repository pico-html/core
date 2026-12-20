import type { UndoFunction } from '@xstd/undo-function';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { StyleTemplate } from '../../../../style/style-template/style-template.ts';
import { appendChild } from '../../../../virtual/node/node/methods/append-child/append-child.ts';
import { removeChild } from '../../../../virtual/node/node/methods/remove-child/remove-child.ts';
import { style } from './style.ts';

describe('style', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  test('Throws when the node is not an HTMLElement', () => {
    const element: Element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const template: StyleTemplate = createMockTemplate('template', [], []);

    expect(() => style(template)(element)).toThrow('Node is not an HTMLElement.');
    expect(template.applyTo).not.toHaveBeenCalled();
  });

  test('Does not apply the templates while the node is disconnected', () => {
    const appliedTemplates: string[] = [];
    const removedTemplates: string[] = [];
    const first: StyleTemplate = createMockTemplate('first', appliedTemplates, removedTemplates);
    const element: HTMLElement = document.createElement('div');

    style(first)(element);

    expect(first.applyTo).not.toHaveBeenCalled();
  });

  test('Applies each style template to the node in order once it is connected', () => {
    const appliedTemplates: string[] = [];
    const removedTemplates: string[] = [];
    const first: StyleTemplate = createMockTemplate('first', appliedTemplates, removedTemplates);
    const second: StyleTemplate = createMockTemplate('second', appliedTemplates, removedTemplates);
    const element: HTMLElement = document.createElement('div');

    style(first, second)(element);

    expect(appliedTemplates).toEqual([]);

    appendChild(document.body, element);

    expect(first.applyTo).toHaveBeenCalledExactlyOnceWith(element);
    expect(second.applyTo).toHaveBeenCalledExactlyOnceWith(element);
    expect(appliedTemplates).toEqual(['first', 'second']);
  });

  test('Removes the applied styles when the node is disconnected', () => {
    const appliedTemplates: string[] = [];
    const removedTemplates: string[] = [];
    const first: StyleTemplate = createMockTemplate('first', appliedTemplates, removedTemplates);
    const second: StyleTemplate = createMockTemplate('second', appliedTemplates, removedTemplates);
    const element: HTMLElement = document.createElement('div');

    style(first, second)(element);
    appendChild(document.body, element);
    removeChild(document.body, element);

    expect(removedTemplates).toEqual(['first', 'second']);
  });

  test('Re-applies the templates when the node is re-connected', () => {
    const appliedTemplates: string[] = [];
    const removedTemplates: string[] = [];
    const first: StyleTemplate = createMockTemplate('first', appliedTemplates, removedTemplates);
    const element: HTMLElement = document.createElement('div');

    style(first)(element);
    appendChild(document.body, element);
    removeChild(document.body, element);
    appendChild(document.body, element);

    expect(appliedTemplates).toEqual(['first', 'first']);
  });

  function createMockTemplate(
    name: string,
    appliedTemplates: string[],
    removedTemplates: string[],
  ): StyleTemplate {
    return {
      applyTo: vi.fn((): UndoFunction => {
        appliedTemplates.push(name);

        return (): void => {
          removedTemplates.push(name);
        };
      }),
    } as unknown as StyleTemplate;
  }
});
