import type { AttributeValue } from '../attribute-value/attribute-value.ts';

export function getAttribute(element: Element, name: string): AttributeValue {
  return element.getAttribute(name);
}
