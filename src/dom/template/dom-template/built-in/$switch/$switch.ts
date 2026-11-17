import { batch, effect, type Signal, untracked } from '@xstd/signal';
import {
  type CapturedInjectionContext,
  InjectionContext,
} from '../../../../../injection-context/injection-context.ts';
import { uid } from '../../../../../misc/uid.ts';
import { DOMMutations } from '../../../../dom-mutations/dom-mutations.ts';
import { VirtualContainer } from '../../../../virtual-container/virtual-container.ts';
import { type DOMTemplate, domTemplate } from '../../dom-template.ts';

export type PicoSwitchCase<GValue> = readonly [...values: GValue[], template: DOMTemplate];

/**
 * Dynamically renders a DOM template based on the value of a signal and matching cases.
 *
 * @param {Signal<GValue>} value A reactive signal whose value determines which case to match.
 * @param {Iterable<PicoSwitchCase<GValue>>} cases An iterable collection of cases where each case is an array consisting of values to match and the associated DOM template.
 * @param {DOMTemplate} [defaultCase] An optional default DOM template to render when no cases match.
 * @returns {DOMTemplate} A DOM template that switches dynamically based on the provided value and matching cases.
 */
export function $switch<GValue>(
  value: Signal<GValue>,
  cases: Iterable<PicoSwitchCase<GValue>>,
  defaultCase?: DOMTemplate,
): DOMTemplate {
  return domTemplate((parentNode: Node, referenceNode: Node | null): void => {
    const context: CapturedInjectionContext = InjectionContext.capture();

    const container: VirtualContainer = new VirtualContainer(`switch:${uid()}`);
    parentNode.insertBefore(container, referenceNode);

    let currentTemplate: DOMTemplate | undefined;

    effect((): void => {
      const _value: GValue = value();

      InjectionContext.restore(context, (): void => {
        untracked<void>((): void => {
          batch((): void => {
            DOMMutations.batch((): void => {
              let nextTemplate: DOMTemplate | undefined;

              for (const switchCase of cases) {
                const last: number = switchCase.length - 1;
                const template: DOMTemplate = switchCase[last] as DOMTemplate;
                for (let i: number = 0; i < last; i++) {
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
                  container.removeChildren();
                }
                if (nextTemplate !== undefined) {
                  container.applyDOMTemplate(nextTemplate);
                }
                currentTemplate = nextTemplate;
              }
            });
          });
        });
      });
    });
  });
}
