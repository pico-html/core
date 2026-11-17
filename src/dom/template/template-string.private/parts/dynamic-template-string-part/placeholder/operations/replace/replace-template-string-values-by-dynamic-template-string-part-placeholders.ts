import { generatePlaceholderOfDynamicTemplateStringPartId } from '../generate/generate-placeholder-of-dynamic-template-string-part-id.ts';

export function replaceTemplateStringValuesByDynamicTemplateStringPartPlaceholders(
  parts: TemplateStringsArray,
  values: readonly unknown[],
): string {
  let content: string = '';

  for (let i: number = 0; i < values.length; i++) {
    content += parts[i] + generatePlaceholderOfDynamicTemplateStringPartId(i);
  }

  content += parts[values.length];

  return content;
}
