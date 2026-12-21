import type { DynamicTemplateStringPartIdToValueMap } from '../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';

/**
 * A template applying an attribute to an element from the values of its dynamic parts.
 */
export interface PreCookedAttributeTemplate {
  (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void;
}
