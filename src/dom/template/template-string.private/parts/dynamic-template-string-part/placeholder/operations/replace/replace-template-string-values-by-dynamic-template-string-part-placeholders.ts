import { generatePlaceholderOfDynamicTemplateStringPartId } from '../generate/generate-placeholder-of-dynamic-template-string-part-id.ts';

/**
 * Joins the static parts of a template string, inserting the placeholder of each value
 * between them.
 *
 * @param parts The static parts of the template string.
 * @param values The values interleaved with the static parts.
 * @returns The content with each value replaced by its placeholder.
 */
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
