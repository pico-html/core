import type { StyleTemplate } from '../../../../style/style-template/style-template.ts';
import type { ElementReferenceHook } from '../../../element/element-reference-hook.ts';
import { htmlElementReferenceHook } from '../../html-element-reference-hook.ts';

/**
 * Applies a series of style templates to an HTML element and returns a reference hook.
 */
export function style(...templates: StyleTemplate[]): ElementReferenceHook {
  return htmlElementReferenceHook((node: HTMLElement): void => {
    for (const template of templates) {
      template.applyTo(node);
    }
  });
}
