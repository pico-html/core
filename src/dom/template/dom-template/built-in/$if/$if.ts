import { batch, effect, type Signal, untracked } from '@xstd/signal';
import {
  type CapturedInjectionContext,
  InjectionContext,
} from '../../../../../injection-context/injection-context.ts';
import { uid } from '../../../../../misc/uid.ts';
import { DOMMutations } from '../../../../dom-mutations/dom-mutations.ts';
import { VirtualContainer } from '../../../../virtual-container/virtual-container.ts';
import { type DOMTemplate, domTemplate } from '../../dom-template.ts';

/**
 * Conditionally renders one of two possible templates based on a reactive boolean signal.
 *
 * @param {Signal<boolean>} condition A reactive signal that determines which template to render. If the signal evaluates to `true`, the `trueTemplate` is rendered. Otherwise, the `falseTemplate` is rendered.
 * @param {DOMTemplate} [trueTemplate] A DOM template to be rendered when the `condition` signal evaluates to `true`. Optional.
 * @param {DOMTemplate} [falseTemplate] A DOM template to be rendered when the `condition` signal evaluates to `false`. Optional.
 * @returns {DOMTemplate} A DOM template that updates dynamically based on the value of the `condition` signal.
 */
export function $if(
  condition: Signal<boolean>,
  trueTemplate?: DOMTemplate | undefined,
  falseTemplate?: DOMTemplate | undefined,
): DOMTemplate {
  return domTemplate((parentNode: Node, referenceNode: Node | null): void => {
    const context: CapturedInjectionContext = InjectionContext.capture();

    const container: VirtualContainer = new VirtualContainer(`if:${uid()}`);
    parentNode.insertBefore(container, referenceNode);

    effect((): void => {
      const _condition: boolean = condition();

      InjectionContext.restore(context, (): void => {
        untracked<void>((): void => {
          batch((): void => {
            DOMMutations.batch((): void => {
              container.removeChildren();
              if (_condition) {
                if (trueTemplate !== undefined) {
                  container.applyDOMTemplate(trueTemplate);
                }
              } else {
                if (falseTemplate !== undefined) {
                  container.applyDOMTemplate(falseTemplate);
                }
              }
            });
          });
        });
      });
    });
  });
}
