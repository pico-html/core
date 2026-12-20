export function afterInit(callback: () => void): void {
  queueMicrotask(callback);
}
