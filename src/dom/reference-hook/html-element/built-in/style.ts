import type { UndoFunction } from '@xstd/undo-function';
import { DOMMutations } from '../../../dom-mutations/dom-mutations.ts';
import type { StyleTemplate } from '../../../style/style-template.ts';
import type { ElementReferenceHook } from '../../element/element-reference-hook.ts';
import { htmlElementReferenceHook } from '../htm-l-element-reference-hook.ts';

/**
 * Applies a series of style templates to an HTML element and returns a reference hook.
 *
 * @param {StyleTemplate[]} templates An array of style templates to be applied to the HTML element.
 * @returns {ElementReferenceHook} A reference hook that binds the supplied style templates to an HTML element and ensures proper cleanup when the element is disconnected.
 */
export function style(...templates: StyleTemplate[]): ElementReferenceHook {
  return htmlElementReferenceHook((node: HTMLElement): void => {
    DOMMutations.onConnected(node, (): UndoFunction => {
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
