import { effectScope } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { isDocumentFragmentNode } from '../../../virtual/document-fragment/is-document-fragment-node.ts';
import { createFragment } from '../../../virtual/fragment/create-fragment.ts';
import type { Fragment } from '../../../virtual/fragment/fragment.ts';
import { appendChild } from '../../../virtual/node/node/methods/append-child/append-child.ts';
import { insertBefore } from '../../../virtual/node/node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../../virtual/node/node/methods/remove-child/remove-child.ts';
import type { DOMTemplate } from '../dom-template.ts';

export interface BootstrapOptions {
  readonly parentNode?: Node;
  readonly referenceNode?: Node | null;
}

export function bootstrap(
  template: DOMTemplate,
  { parentNode = document.body, referenceNode = null }: BootstrapOptions = {},
): UndoFunction {
  let node: Node;

  const stopEffectScope: UndoFunction = effectScope((): void => {
    node = template();

    if (isDocumentFragmentNode(node)) {
      const fragment: Fragment = createFragment();
      appendChild(fragment, node);
      node = fragment;
    }

    insertBefore(parentNode, node, referenceNode);
  });

  return (): void => {
    stopEffectScope();
    removeChild(parentNode, node);
  };
}
