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
import { isDOMTemplate } from '../../is-dom-template/is-dom-template.ts';

export type PicoSwitchCase<GValue> = readonly [...values: GValue[], template: DOMTemplate];

/**
 * Dynamically renders a DOM template based on the value of a signal and matching cases.
 */
export function $switch<GValue>(
  value: Signal<GValue>,
  switchCases: Iterable<PicoSwitchCase<GValue>>,
  defaultCase?: DOMTemplate,
): Fragment {
  const container: Fragment = createFragment(`switch:${uid()}`);

  const _switchCases: readonly PicoSwitchCase<GValue>[] = Array.from(
    switchCases,
    (switchCase: PicoSwitchCase<GValue>, index: number): PicoSwitchCase<GValue> => {
      if (switchCase.length < 2) {
        throw new Error(
          `Expected at least one value and one DOMTemplate into switch case #${index}.`,
        );
      } else {
        const last: DOMTemplate | GValue = switchCase[switchCase.length - 1];

        if (!isDOMTemplate(last)) {
          throw new TypeError('Expected DOMTemplate as last item of PicoSwitchCase entry.');
        }

        return [...switchCase.slice(0, -1), last] as PicoSwitchCase<GValue>;
      }
    },
  );

  let currentTemplate: DOMTemplate | undefined;

  weakEffect((container: Fragment): UndoFunction => {
    const _value: GValue = value();

    return batchUntracked((): UndoFunction => {
      return effectScope((): void => {
        let nextTemplate: DOMTemplate | undefined;

        for (const switchCase of _switchCases) {
          const lastIndex: number = switchCase.length - 1;
          const template: DOMTemplate = switchCase[lastIndex] as DOMTemplate;
          for (let i: number = 0; i < lastIndex; i++) {
            if (_value === switchCase[i]) {
              nextTemplate = template;
              break;
            }
          }
        }

        if (nextTemplate === undefined) {
          nextTemplate = defaultCase;
        }

        if (currentTemplate !== nextTemplate) {
          if (currentTemplate !== undefined) {
            removeChildren(container);
          }

          if (nextTemplate !== undefined) {
            appendChild(container, nextTemplate());
          }

          currentTemplate = nextTemplate;
        }
      });
    });
  }, container);

  return container;
}
