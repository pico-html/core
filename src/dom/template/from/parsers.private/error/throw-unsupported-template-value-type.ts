export function throwUnsupportedTemplateValueType(value: unknown): never {
  console.log(value);
  throw new Error('Unsupported value type');
}
