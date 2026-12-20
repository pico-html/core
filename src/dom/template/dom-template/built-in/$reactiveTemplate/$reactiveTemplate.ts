import { effectScope, type Signal } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { batchUntracked } from '../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { uid } from '../../../../../libs/uid/uid.private.ts';
import { weakEffect } from '../../../../../libs/weak/weak-effect/weak-effect.ts';
import { createFragment } from '../../../../virtual/fragment/create-fragment.ts';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { appendChild } from '../../../../virtual/node/node/methods/append-child/append-child.ts';
import { removeChildren } from '../../../../virtual/node/node/methods/remove-children/remove-children.ts';
import type { DOMTemplate } from '../../dom-template.ts';

/**
 * Renders the template currently held by a reactive signal, and replaces it when the
 * signal changes.
 *
 * @example
 * ```ts
 * const view = signal<DOMTemplate>((): Node => html`<div>Loading</div>`);
 *
 * const container = $reactiveTemplate(view);
 *
 * view.set((): Node => html`<div>Loaded</div>`); // container now renders the new template
 * ```
 *
 * @param reactiveTemplate The reactive signal holding the template to render.
 * @returns The `Fragment` container rendering the current template.
 */
export function $reactiveTemplate(reactiveTemplate: Signal<DOMTemplate>): Fragment {
  const container: Fragment = createFragment(`reactive-template:${uid()}`);

  weakEffect((container: Fragment): UndoFunction => {
    const template: DOMTemplate = reactiveTemplate();

    return batchUntracked((): UndoFunction => {
      return effectScope((): void => {
        removeChildren(container);
        appendChild(container, template());
      });
    });
  }, container);

  return container;
}
