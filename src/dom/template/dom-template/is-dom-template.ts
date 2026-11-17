import { DOM_TEMPLATE, type DOMTemplate } from './dom-template.ts';

/**
 * Returns true if the given input is a DOM template.
 */
export function isDOMTemplate(input: unknown): input is DOMTemplate {
  return typeof input === 'function' && Reflect.has(input, DOM_TEMPLATE);
}
