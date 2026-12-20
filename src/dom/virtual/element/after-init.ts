/**
 * Invokes the `callback` in the next microtask.
 */
export function afterInit(callback: () => void): void {
  queueMicrotask(callback);
}
