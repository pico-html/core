import { isHTMLElement } from '../../virtual/element/html-element/is-html-element.ts';
import type { ElementReferenceHook } from '../element/element-reference-hook.ts';

/**
 * A function receiving an HTMLElement to apply operations on it.
 */
export interface HTMLElementReferenceHook {
  (node: HTMLElement): void;
}

/**
 * Creates an `ElementReferenceHook` from an `HTMLElementReferenceHook`.
 *
 * @param {HTMLElementReferenceHook} hook The hook to transform.
 * @returns {ElementReferenceHook} A new ElementReferenceHook that applies the provided hook when
 *  the node is an HTMLElement, and throws otherwise.
 */
export function htmlElementReferenceHook(hook: HTMLElementReferenceHook): ElementReferenceHook {
  return (node: Element): void => {
    if (!isHTMLElement(node)) {
      throw new Error('Node is not an HTMLElement.');
    }
    hook(node);
  };
}
