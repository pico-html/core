import type { FunctionType } from './function-type.ts';
import { WeakRefGroup } from './weak-ref-group.ts';

export interface WeakCallbackFunction<GCapturedArguments extends readonly WeakKey[]> {
  (...capturedArguments: GCapturedArguments): void;
}

export class WeakCallback<GCapturedArguments extends readonly WeakKey[]> {
  readonly #fnc: WeakCallbackFunction<GCapturedArguments>;
  readonly #ref: WeakRefGroup<GCapturedArguments>;

  constructor(fnc: WeakCallbackFunction<GCapturedArguments>, ...args: GCapturedArguments) {
    this.#fnc = fnc;
    this.#ref = new WeakRefGroup<GCapturedArguments>(args);
  }

  get fnc(): FunctionType<[], boolean> {
    return this.call.bind(this);
  }

  call(): boolean {
    const captured: GCapturedArguments | undefined = this.#ref.deref();

    if (captured === undefined) {
      return false;
    } else {
      Reflect.apply(this.#fnc, undefined, captured);
      return true;
    }
  }
}

export type GenericWeakCallback = WeakCallback<any>;
