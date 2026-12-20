import { computed, type Signal } from '@xstd/signal';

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

    if (remainingValue !== undefined) {
      if (output === '') {
        output += remainingValue;
      } else {
        output += ` ${remainingValue}`;
      }
    }

    return output;
  });
}
