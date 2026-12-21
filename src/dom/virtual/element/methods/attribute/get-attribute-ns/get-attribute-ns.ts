import type { AttributeValue } from '../attribute-value/attribute-value.ts';

/**
 * Returns the value of the attribute `localName` of `element`, in the namespace
 * `namespace`, or `null` when the attribute is absent.
 */
export function getAttributeNS(
  element: Element,
  namespace: string,
  localName: string,
): AttributeValue {
  return element.getAttributeNS(namespace, localName);
}
