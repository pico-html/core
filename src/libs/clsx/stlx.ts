import { computed, type Signal } from '@xstd/signal';

export function stlx(
  input: Record<string, string | Signal<string>>,
  remaining?: string | Signal<string | undefined> | undefined,
): Signal<string> {
  return computed((): string => {
    let output: string = '';

    for (const [key, value] of Object.entries(input)) {
      const property: string = ` ${key}: ${typeof value === 'string' ? value : value()}`;
      if (output === '') {
        output += property;
      } else {
        output += `; ${property}`;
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
