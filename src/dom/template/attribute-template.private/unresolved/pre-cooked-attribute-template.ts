import type { DynamicTemplateStringPartIdToValueMap } from '../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';

export interface PreCookedAttributeTemplate {
  (variables: DynamicTemplateStringPartIdToValueMap, element: Element): void;
}
