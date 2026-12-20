import type { UndoFunction } from '@xstd/undo-function';
import type { StyleTemplate } from '../../../../style/style-template/style-template.ts';
import { onConnected } from '../../../../virtual/node/node/properties/is-connected/on-connected/on-connected.ts';
import type { ElementReferenceHook } from '../../../element/element-reference-hook.ts';
import { htmlElementReferenceHook } from '../../html-element-reference-hook.ts';

/**
 * Creates a reference hook applying the provided style templates to an `HTMLElement`,
 * in order, once it is connected to a document (directly or indirectly): the applied
 * styles are removed when it is disconnected, and re-applied when it is re-connected.
 *
 * @param templates The style templates to apply, in order.
 * @returns A reference hook applying each style template to the element, in order,
 * while it is connected.
 */
export function style(...templates: StyleTemplate[]): ElementReferenceHook {
  return htmlElementReferenceHook((node: HTMLElement): void => {
    onConnected(node, (node: HTMLElement): UndoFunction => {
      const undoFunctions: UndoFunction[] = templates.map(
        (template: StyleTemplate): UndoFunction => {
          return template.applyTo(node);
        },
      );

      return (): void => {
        for (let i: number = 0; i < undoFunctions.length; i++) {
          undoFunctions[i]();
        }
      };
    });
  });
}
