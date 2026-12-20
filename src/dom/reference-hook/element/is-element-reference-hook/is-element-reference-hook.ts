import type { ElementReferenceHook } from '../element-reference-hook.ts';

export function isElementReferenceHook(value: unknown): value is ElementReferenceHook {
  return typeof value === 'function';
}
