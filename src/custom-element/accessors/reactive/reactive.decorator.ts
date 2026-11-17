import { signal, type WritableSignal } from '@xstd/signal';
import type { ClassAccessorDecorator } from '../../types/decorator/class-accessor-decorator.ts';

/**
 * A decorator used to make a property _reactive_.
 *
 * The property becomes observable using an `effect`.
 *
 * @example
 *
 * ```ts
 * @Component({
 *   name: 'demo-component',
 * })
 * export class DecoComponent extends HTMLElement {
 *   @Reactive()
 *   accessor width: number = 10;
 *
 *   @Reactive()
 *   accessor height: number = 5;
 *
 *   readonly #surface = computed(() => this.width * this.height);
 *
 *   constructor() {
 *     super();
 *
 *     effect(() => {
 *       console.log(`width: ${this.width}`);
 *     });
 *
 *     effect(() => {
 *       console.log(`surface: ${this.#surface}`);
 *     });
 *
 *     // logs:
 *     // width: 10
 *     // surface: 50
 *
 *     setTimeout(() => {
 *       this.width = 20;
 *       // logs:
 *       // width: 20
 *       // surface: 100
 *     }, 500);
 *   }
 * }
 * ```
 */
export function Reactive<GThis extends WeakKey, GValue>(): ClassAccessorDecorator<GThis, GValue> {
  return (
    { get, set }: ClassAccessorDecoratorTarget<GThis, GValue>,
    context: ClassAccessorDecoratorContext<GThis, GValue>,
  ): ClassAccessorDecoratorResult<GThis, GValue> | void => {
    if (context.kind !== 'accessor') {
      throw new Error('Reactive decorator can only be used on accessors');
    }

    const signals: WeakMap<GThis, WritableSignal<GValue>> = new WeakMap();

    const getSignal = (self: GThis): WritableSignal<GValue> => {
      // return get.call(self) as unknown as WritableSignal<GValue>;
      const signal: WritableSignal<GValue> | undefined = signals.get(self);
      if (signal === undefined) {
        throw new Error('Signal not found');
      }
      return signal;
    };

    return {
      get(this: GThis): GValue {
        const getValue: GValue = get.call(this);
        const signalValue: GValue = getSignal(this)();
        if (signalValue !== getValue) {
          throw new Error('Signal value does not match the accessor value');
        }
        return getValue;
      },
      set(this: GThis, value: GValue): void {
        set.call(this, value);
        getSignal(this).set(value);
      },
      init(this: GThis, value: GValue): GValue {
        if (signals.has(this)) {
          throw new Error('Signal already exists');
        }

        signals.set(this, signal<GValue>(value));

        return value;
      },
    };
  };
}
