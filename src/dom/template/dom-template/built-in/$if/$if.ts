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
 * Conditionally renders one of two possible templates based on a reactive boolean signal.
 */
export function $if(
  condition: Signal<boolean>,
  trueTemplate?: DOMTemplate | undefined,
  falseTemplate?: DOMTemplate | undefined,
): Fragment {
  const container: Fragment = createFragment(`if:${uid()}`);

  weakEffect((container: Fragment): UndoFunction => {
    const _condition: boolean = condition();

    return batchUntracked((): UndoFunction => {
      return effectScope((): void => {
        removeChildren(container);
        if (_condition) {
          if (trueTemplate !== undefined) {
            appendChild(container, trueTemplate());
          }
        } else {
          if (falseTemplate !== undefined) {
            appendChild(container, falseTemplate());
          }
        }
      });
    });
  }, container);

  return container;
}
