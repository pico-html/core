import { setAttribute } from '../set-attribute/set-attribute.ts';

/**
 * Removes the attribute `name` of `element`.
 *
 * Does nothing when the attribute is absent.
 */
export function removeAttribute(element: Element, name: string): void {
  setAttribute(element, name, null);
}
