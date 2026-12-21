/**
 * Invokes the `callback` in the next microtask.
 *
 * Intended for custom element constructors: while the element is still being constructed,
 * operations on it are not possible yet (its attributes and children are not available).
 * Deferring the initialization operations with `afterInit` runs them once the element is
 * fully constructed, before the rendering.
 *
 * @example
 * ```ts
 * class MyElement extends HTMLElement {
 *   constructor() {
 *     super();
 *
 *     afterInit((): void => {
 *       // the element is now fully constructed: safe to read its attributes
 *       // and children, or to initialize its content
 *     });
 *   }
 * }
 * ```
 */
export function afterInit(callback: () => void): void {
  queueMicrotask(callback);
}
