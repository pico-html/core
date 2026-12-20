import type { AttributeValue } from '../attribute-value/attribute-value.ts';
import { getAttribute } from '../get-attribute/get-attribute.ts';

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
