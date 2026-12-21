import type { AttributeValue } from '../attribute-value/attribute-value.ts';
import { getAttribute } from '../get-attribute/get-attribute.ts';

/**
 * Sets the attribute `name` of `element` to `value`.
 *
 * Does nothing when the attribute already has the same value. `null` removes the attribute.
 */
export function setAttribute(element: Element, name: string, value: AttributeValue): void {
  const previous: AttributeValue = getAttribute(element, name);
  if (previous !== value) {
    if (value === null) {
      element.removeAttribute(name);
    } else {
      element.setAttribute(name, value);
    }
  }
}
