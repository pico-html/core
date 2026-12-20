import type { StyleTemplate } from '../../../../style/style-template/style-template.ts';
import type { ElementReferenceHook } from '../../../element/element-reference-hook.ts';
import { htmlElementReferenceHook } from '../../html-element-reference-hook.ts';

/**
 * Creates a reference hook applying the provided style templates to an `HTMLElement`, in order.
 *
 * @param templates The style templates to apply, in order.
 * @returns A reference hook applying each style template to the element, in order.
 */
export function style(...templates: StyleTemplate[]): ElementReferenceHook {
  return htmlElementReferenceHook((node: HTMLElement): void => {
    for (const template of templates) {
      template.applyTo(node);
    }
  });
}
