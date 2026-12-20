import { computed, type Signal } from '@xstd/signal';

/**
 * Joins style declarations into a single reactive inline style string.
 *
 * Static declarations use their string value; signal declarations use their current value.
 * The `remaining` declarations are appended as-is.
 *
 * @param input The style properties, mapped to their static or reactive value.
 * @param remaining Additional style declarations appended to the output.
 * @returns A signal of the declarations, separated by `"; "`.
 */
export function stlx(
  input: Record<string, string | Signal<string>>,
  remaining?: string | Signal<string | undefined> | undefined,
): Signal<string> {
  return computed((): string => {
    let output: string = '';

    for (const [key, value] of Object.entries(input)) {
      const property: string = `${key}: ${typeof value === 'string' ? value : value()}`;
      output = output === '' ? property : `${output}; ${property}`;
    }

    const remainingValue: string | undefined =
      remaining === undefined || typeof remaining === 'string' ? remaining : remaining();

    if (remainingValue !== undefined && remainingValue !== '') {
      output = output === '' ? remainingValue : `${output}; ${remainingValue}`;
    }

    return output;
  });
}
