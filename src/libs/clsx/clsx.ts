import { computed, type Signal } from '@xstd/signal';

/**
 * Joins class names into a single reactive class name string.
 *
 * Static class names are included when their boolean value is `true`; signal class names
 * are included while their current value is `true`. The `remaining` class names are appended as-is.
 *
 * @param input The class names, mapped to their static or reactive activation state.
 * @param remaining Additional class names appended to the output.
 * @returns A signal of the truthy class names, separated by spaces.
 */
export function clsx(
  input: Record<string, boolean | Signal<boolean>>,
  remaining?: string | Signal<string | undefined> | undefined,
): Signal<string> {
  return computed((): string => {
    let output: string = '';

    for (const [key, value] of Object.entries(input)) {
      if (typeof value === 'boolean' ? value : value()) {
        if (output === '') {
          output += key;
        } else {
          output += ` ${key}`;
        }
      }
    }

    const remainingValue: string | undefined =
      remaining === undefined || typeof remaining === 'string' ? remaining : remaining();

    if (remainingValue !== undefined && remainingValue !== '') {
      if (output === '') {
        output += remainingValue;
      } else {
        output += ` ${remainingValue}`;
      }
    }

    return output;
  });
}
