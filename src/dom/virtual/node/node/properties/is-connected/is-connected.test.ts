import { effect } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { attachShadow } from '../../../../shadow-root/methods/attach-shadow/attach-shadow.ts';
import { appendChild } from '../../methods/append-child/append-child.ts';
import { removeChild } from '../../methods/remove-child/remove-child.ts';
import { isConnected } from './is-connected.ts';

describe('isConnected', () => {
  test('The document is connected', () => {
    expect(isConnected(document)).toBe(true);
  });

  test('A standalone node is not connected', () => {
    const element: HTMLDivElement = document.createElement('div');

    expect(isConnected(element)).toBe(false);
  });

  test('A node appended to the document is connected', () => {
    const element: HTMLDivElement = document.createElement('div');
    appendChild(document.body, element);

    expect(isConnected(element)).toBe(true);
  });

  test('A child of a connected node is connected', () => {
    const parent: HTMLDivElement = document.createElement('div');
    appendChild(document.body, parent);
    const child: Text = appendChild(parent, new Text());

    expect(isConnected(child)).toBe(true);
  });

  test('A child of a detached node is not connected', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const child: Text = appendChild(parent, new Text());

    expect(isConnected(child)).toBe(false);
  });

  test('Traverses through a Fragment intermediate parent', () => {
    const parent: HTMLDivElement = document.createElement('div');
    appendChild(document.body, parent);
    const fragment: Fragment = appendChild(parent, new Fragment());
    const child: Text = appendChild(fragment, new Text());

    expect(isConnected(child)).toBe(true);
  });

  describe('With ShadowRoot', () => {
    test('A ShadowRoot is connected when its host is connected', () => {
      const host: HTMLDivElement = document.createElement('div');
      appendChild(document.body, host);
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });

      expect(isConnected(shadowRoot)).toBe(true);
    });

    test('A ShadowRoot is not connected when its host is detached', () => {
      const host: HTMLDivElement = document.createElement('div');
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });

      expect(isConnected(shadowRoot)).toBe(false);
    });

    test('A child of a connected ShadowRoot is connected', () => {
      const host: HTMLDivElement = document.createElement('div');
      appendChild(document.body, host);
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });
      const child: Element = appendChild(shadowRoot, document.createElement('span'));

      expect(isConnected(child)).toBe(true);
    });
  });

  describe('Reactivity', () => {
    test('Re-evaluates an effect when the node is connected and disconnected', () => {
      const element: HTMLDivElement = document.createElement('div');
      const states: boolean[] = [];

      const stop: UndoFunction = effect((): void => {
        states.push(isConnected(element));
      });

      appendChild(document.body, element);
      removeChild(document.body, element);

      expect(states).toEqual([false, true, false]);

      stop();
    });

    test('Re-evaluates an effect when an ancestor of the node moves', () => {
      const parent: HTMLDivElement = document.createElement('div');
      appendChild(parent, document.createElement('span'));
      const child: HTMLSpanElement = parent.lastElementChild as HTMLSpanElement;
      const states: boolean[] = [];

      const stop: UndoFunction = effect((): void => {
        states.push(isConnected(child));
      });

      appendChild(document.body, parent);
      removeChild(document.body, parent);

      expect(states).toEqual([false, true, false]);

      stop();
    });
  });
});
