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
 * Conditionally renders one of two templates based on a reactive condition.
 *
 * The returned fragment container renders `trueTemplate` while `condition` is true, and
 * `falseTemplate` while it is false. When the corresponding template is not provided,
 * nothing is rendered. The rendered content is replaced on each condition change.
 *
 * @example
 * ```ts
 * const visible = signal(true);
 *
 * const container = $if(
 *   visible,
 *   (): Node => html`<div>Visible</div>`,
 *   (): Node => html`<div>Hidden</div>`,
 * );
 *
 * visible.set(false); // container now renders `<div>Hidden</div>`
 * ```
 *
 * @param condition The reactive condition selecting the rendered template.
 * @param trueTemplate The template rendered while the condition is true.
 * @param falseTemplate The template rendered while the condition is false.
 * @returns The `Fragment` container rendering the template selected by the condition.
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
