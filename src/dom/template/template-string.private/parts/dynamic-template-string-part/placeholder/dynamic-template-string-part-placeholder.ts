import type { DynamicTemplateStringPartId } from '../id/dynamic-template-string-part-id.ts';

/**
 * A dynamic part of a template string represented by a placeholder.
 */
export type DynamicTemplateStringPartPlaceholder =
  `__DYNAMIC_TEMPLATE_STRING_PART_PLACEHOLDER_${DynamicTemplateStringPartId}__`;
