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
