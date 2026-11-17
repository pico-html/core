import {
  type ExtraInjectedEntries,
  InjectionContext,
} from '../../../../injection-context/injection-context.ts';
import { DOMMutations } from '../../../dom-mutations/dom-mutations.ts';
import type { DOMTemplate } from '../dom-template.ts';

export interface BootstrapOptions {
  readonly parentNode?: Node;
  readonly referenceNode?: Node | null;
  readonly context?: ExtraInjectedEntries;
}

/**
 * Bootstraps a `DOMTemplate`: applies it to the given parent and reference nodes.
 */
export function bootstrap(
  template: DOMTemplate,
  { parentNode = document.body, referenceNode = null, context = [] }: BootstrapOptions = {},
): void {
  InjectionContext.extend(context, (): void => {
    DOMMutations.batch((): void => {
      template(parentNode, referenceNode);
    });
  });
}
