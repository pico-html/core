import { effect } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { WeakRefGroup } from './weak-ref-group.ts';

export interface RunWeakEffect<GCapturedArguments extends readonly WeakKey[]> {
  (...capturedArguments: GCapturedArguments): UndoFunction | undefined | void;
}

export function weakEffect<GCapturedArguments extends readonly WeakKey[]>(
  fnc: RunWeakEffect<GCapturedArguments>,
  ...capturedArguments: GCapturedArguments
): UndoFunction {
  const weakCapturedArguments = new WeakRefGroup<GCapturedArguments>(capturedArguments);

  let stopEffect: UndoFunction;
  let effectStopped: boolean = false;

  stopEffect = effect((): UndoFunction | undefined | void => {
    const capturedArguments: GCapturedArguments | undefined = weakCapturedArguments.deref();

    if (capturedArguments === undefined) {
      if (stopEffect === undefined) {
        effectStopped = true;
      } else {
        stopEffect();
      }
    } else {
      return Reflect.apply(fnc, undefined, capturedArguments);
    }
  });

  if (effectStopped) {
    stopEffect();
  }

  return stopEffect;
}
