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

/**
 * A switch case: one or more values (matched by strict identity) followed by the
 * template rendered when one of them matches.
 *
 * @template GValue The type of the case values.
 */
export type PicoSwitchCase<GValue> = readonly [...values: GValue[], template: DOMTemplate];

/**
 * Renders the template of the first case matching a reactive value.
 *
 * Each case associates one or more values with a template: the values are matched by
 * strict identity against the current value. When no case matches, the default case
 * template is rendered, or nothing when omitted. The rendered template is replaced on
 * each value change: switching to a value without any matching case clears the
 * previously rendered template.
 *
 * @example
 * ```ts
 * const route = signal('home');
 *
 * const container = $switch(
 *   route,
 *   [
 *     ['home', (): Node => html`<div>Home</div>`],
 *     ['about', (): Node => html`<div>About</div>`],
 *   ],
 *   (): Node => html`<div>Not found</div>`,
 * );
 *
 * route.set('about'); // container now renders `<div>About</div>`
 * ```
 *
 * @param value The reactive value matched against the cases.
 * @param switchCases The cases, each associating values with a template.
 * @param defaultCase The template rendered when no case matches.
 * @returns The `Fragment` container rendering the template of the matching case.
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

        switchCasesLoop: for (const switchCase of _switchCases) {
          const lastIndex: number = switchCase.length - 1;
          const template: DOMTemplate = switchCase[lastIndex] as DOMTemplate;
          for (let i: number = 0; i < lastIndex; i++) {
            if (_value === switchCase[i]) {
              nextTemplate = template;
              break switchCasesLoop;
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
