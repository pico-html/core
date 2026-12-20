/**
 * Throws the error reported when a template receives a value it cannot render.
 *
 * @param value The unsupported value.
 */
export function throwUnsupportedTemplateValueType(value: unknown): never {
  console.log(value);
  throw new Error('Unsupported value type');
}
