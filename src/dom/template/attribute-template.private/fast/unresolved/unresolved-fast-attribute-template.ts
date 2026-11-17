import type { DynamicTemplateStringPartIdToValueMap } from '../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import type { FastAttributeTemplate } from '../fast-attribute-template.ts';

export interface UnresolvedFastAttributeTemplate {
  (variables: DynamicTemplateStringPartIdToValueMap): FastAttributeTemplate;
}
