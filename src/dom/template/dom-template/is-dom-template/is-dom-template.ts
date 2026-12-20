import type { DOMTemplate } from '../dom-template.ts';

export function isDOMTemplate(value: unknown): value is DOMTemplate {
  return typeof value === 'function';
}
