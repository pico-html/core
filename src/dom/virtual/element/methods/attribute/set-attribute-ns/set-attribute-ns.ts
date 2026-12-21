import type { AttributeValue } from '../attribute-value/attribute-value.ts';
import { getAttributeNS } from '../get-attribute-ns/get-attribute-ns.ts';
import { setAttribute } from '../set-attribute/set-attribute.ts';

/**
 * Sets the attribute `qualifiedName` of `element`, in the namespace `namespace`, to `value`.
 *
 * Does nothing when the attribute already has the same value. `null` removes the attribute.
 * A `null` namespace falls back to `setAttribute` (plain, case-insensitive HTML semantics).
 */
export function setAttributeNS(
  element: Element,
  namespace: string | null,
  qualifiedName: string,
  value: AttributeValue,
): void {
  if (namespace === null) {
    setAttribute(element, qualifiedName, value);
    return;
  }

  const localName: string = qualifiedName.slice(qualifiedName.indexOf(':') + 1);
  const previous: AttributeValue = getAttributeNS(element, namespace, localName);

  if (previous !== value) {
    if (value === null) {
      element.removeAttributeNS(namespace, localName);
    } else {
      element.setAttributeNS(namespace, qualifiedName, value);
    }
  }
}
