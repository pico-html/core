import type { ClassAccessorDecorator } from '../../types/decorator/class-accessor-decorator.ts';

export interface ValidateFunction<GThis, GValue> {
  (value: GValue, target: GThis, name: string | symbol): void;
}

/**
 * A decorator used to validate a property's value when set.
 *
 * @exemple
 *
 * ```ts
 * import * as z from 'zod';
 *
 * @Component({
 *   name: 'demo-component',
 * })
 * export class DecoComponent extends HTMLElement {
 *   @Validate(zodValidation(z.number().min(0)))
 *   accessor width: number = 10;
 *
 *   constructor() {
 *     super();
 *
 *     this.width = -1; // throws
 *   }
 * }
 * ```
 */
export function Validate<GThis, GValue>(
  validate: ValidateFunction<GThis, GValue>,
): ClassAccessorDecorator<GThis, GValue> {
  return (
    { get, set }: ClassAccessorDecoratorTarget<GThis, GValue>,
    context: ClassAccessorDecoratorContext<GThis, GValue>,
  ): ClassAccessorDecoratorResult<GThis, GValue> | void => {
    if (context.kind !== 'accessor') {
      throw new Error('Reactive decorator can only be used on accessors');
    }

    return {
      get(this: GThis): GValue {
        return get.call(this);
      },
      set(this: GThis, value: GValue): void {
        validate(value, this, context.name);
        set.call(this, value);
      },
      init(this: GThis, value: GValue): GValue {
        validate(value, this, context.name);
        return value;
      },
    };
  };
}
