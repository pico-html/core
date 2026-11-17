import { batch, untracked } from '@xstd/signal';
import type { FastDOMTemplate } from './fast.private/fast-dom-template.ts';

export const DOM_TEMPLATE = Symbol('DOM_TEMPLATE');

/**
 * A function to apply a "DOM template": insert DOM Nodes into `parentNode` before `referenceNode`.
 */
export interface DOMTemplate extends FastDOMTemplate {
  [DOM_TEMPLATE]: unknown;

  toNode(): Node;
}

/**
 * Creates a `DOMTemplate`.
 */
export function domTemplate(template: FastDOMTemplate): DOMTemplate {
  return Object.assign(template, {
    [DOM_TEMPLATE]: true,
    toNode: (): Node => {
      return untracked<Node>((): Node => {
        return batch<Node>((): Node => {
          const container: DocumentFragment = new DocumentFragment();
          template(container, null);
          const firstChild: ChildNode | null = container.firstChild;
          return firstChild === null || container.lastChild !== firstChild ? container : firstChild;
        });
      });
    },
  });
}
