import { setAttribute } from '../set-attribute/set-attribute.ts';

export function removeAttribute(element: Element, name: string): void {
  setAttribute(element, name, null);
}
