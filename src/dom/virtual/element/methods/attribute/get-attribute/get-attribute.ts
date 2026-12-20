import type { AttributeValue } from '../attribute-value/attribute-value.ts';

/**
 * Returns the value of the attribute `name` of `element`, or `null` when the attribute is absent.
 */
export function getAttribute(element: Element, name: string): AttributeValue {
  return element.getAttribute(name);
}
