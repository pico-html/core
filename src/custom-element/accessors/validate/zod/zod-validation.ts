import type { ZodType } from 'zod';
import type { ValidateFunction } from '../validate.decorator.ts';

export interface ZodValidationOptions {
  readonly deferredInit?: boolean;
}

export function zodValidation<GThis extends WeakKey, GValue>(
  schema: ZodType<GValue>,
  { deferredInit = false }: ZodValidationOptions = {},
): ValidateFunction<GThis, GValue> {
  const initialized: WeakMap<GThis, Set<string | symbol>> = new WeakMap();

  return (value: GValue, target: GThis, name: string | symbol): void => {
    if (deferredInit) {
      let initializedProperties: Set<string | symbol> | undefined = initialized.get(target);

      if (initializedProperties === undefined) {
        initializedProperties = new Set();
        initialized.set(target, initializedProperties);
      }

      if (!initializedProperties.has(name)) {
        initializedProperties.add(name);
        if (value === undefined) {
          return;
        }
      }
    }

    const result = schema.safeParse(value);

    if (!result.success) {
      throw new Error(
        `Failed to validate value ${JSON.stringify(String(name))}: ${result.error.message}`,
        {
          cause: result.error,
        },
      );
    }
  };
}
