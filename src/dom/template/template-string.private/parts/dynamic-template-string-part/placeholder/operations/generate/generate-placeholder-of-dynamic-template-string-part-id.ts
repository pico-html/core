import type { DynamicTemplateStringPartId } from '../../../id/dynamic-template-string-part-id.ts';
import type { DynamicTemplateStringPartPlaceholder } from '../../dynamic-template-string-part-placeholder.ts';

/**
 * Generates a placeholder to identify a dynamic part by its id in a template string.
 */
export function generatePlaceholderOfDynamicTemplateStringPartId(
  id: DynamicTemplateStringPartId,
): DynamicTemplateStringPartPlaceholder {
  return `__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_${id}__`;
}
