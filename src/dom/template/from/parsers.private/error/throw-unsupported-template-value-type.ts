/**
 * Throws the error reported when a template receives a value it cannot render.
 *
 * The rejected value is attached to the error as its `cause`.
 *
 * @param value The unsupported value.
 */
export function throwUnsupportedTemplateValueType(value: unknown): never {
  throw new Error('Unsupported value type', { cause: value });
}
