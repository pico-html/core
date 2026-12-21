import { describe, expect, test } from 'vitest';
import { Fragment } from '../../../../fragment/fragment.ts';
import { attachShadow } from '../../../../shadow-root/methods/attach-shadow/attach-shadow.ts';
import { appendChild } from '../../methods/append-child/append-child.ts';
import { getRootNode } from './get-root-node.ts';

describe('getRootNode', () => {
  test('Returns a standalone node', () => {
    const element: HTMLDivElement = document.createElement('div');

    expect(getRootNode(element)).toBe(element);
  });

  test('Returns the parent of a child node', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const child: Text = appendChild(parent, new Text());

    expect(getRootNode(child)).toBe(parent);
  });

  test('Returns the topmost ancestor', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const middle: Element = appendChild(parent, document.createElement('span'));
    const child: Text = appendChild(middle, new Text());

    expect(getRootNode(child)).toBe(parent);
  });

  test('Traverses through a Fragment intermediate parent', () => {
    const parent: HTMLDivElement = document.createElement('div');
    const fragment: Fragment = appendChild(parent, new Fragment());
    const child: Text = appendChild(fragment, new Text());

    expect(getRootNode(child)).toBe(parent);
  });

  describe('With ShadowRoot', () => {
    test('Returns the ShadowRoot by default', () => {
      const host: HTMLDivElement = document.createElement('div');
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });
      const child: Element = appendChild(shadowRoot, document.createElement('span'));

      expect(getRootNode(child)).toBe(shadowRoot);
      expect(getRootNode(shadowRoot)).toBe(shadowRoot);
    });

    test('Returns the host when composed', () => {
      const host: HTMLDivElement = document.createElement('div');
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });
      const child: Element = appendChild(shadowRoot, document.createElement('span'));

      expect(getRootNode(child, { composed: true })).toBe(host);
      expect(getRootNode(shadowRoot, { composed: true })).toBe(host);
    });

    test('Returns the topmost ancestor when composed and the host has a parent', () => {
      const parent: HTMLDivElement = document.createElement('div');
      const host: HTMLDivElement = appendChild(parent, document.createElement('div'));
      const shadowRoot: ShadowRoot = attachShadow(host, { mode: 'open' });
      const child: Element = appendChild(shadowRoot, document.createElement('span'));

      expect(getRootNode(child, { composed: true })).toBe(parent);
    });
  });
});
