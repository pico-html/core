import type { DynamicTemplateStringPartIdToValueMap } from '../../../template-string.private/parts/dynamic-template-string-part/id/map/dynamic-template-string-part-id-to-value-map.ts';
import type { FastDOMTemplate } from '../fast-dom-template.ts';

export interface UnresolvedFastDOMTemplate {
  (variables: DynamicTemplateStringPartIdToValueMap): FastDOMTemplate;
}
