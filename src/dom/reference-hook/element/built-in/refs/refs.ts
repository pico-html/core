import type { ElementReferenceHook } from '../../element-reference-hook.ts';

/**
 * Combines multiple ElementReferenceHooks into a single hook that calls each provided hook in sequence.
 *
 * @param {ElementReferenceHook[]} refs A list of ElementReferenceHook functions to be called sequentially.
 * @returns {ElementReferenceHook} A new ElementReferenceHook that, when invoked, executes all the provided hooks in order.
 */
export function refs(...refs: ElementReferenceHook[]): ElementReferenceHook {
  return (node: Element): void => {
    for (const ref of refs) {
      ref(node);
    }
  };
}
