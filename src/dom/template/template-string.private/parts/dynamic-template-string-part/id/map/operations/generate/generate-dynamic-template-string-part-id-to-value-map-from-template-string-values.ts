import type { DynamicTemplateStringPartId } from '../../../dynamic-template-string-part-id.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../dynamic-template-string-part-id-to-value-map.ts';

export function generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues(
  values: readonly unknown[],
): DynamicTemplateStringPartIdToValueMap {
  const variables: Map<DynamicTemplateStringPartId /* id */, unknown /* value */> = new Map();

  for (let i: number = 0; i < values.length; i++) {
    variables.set(i, values[i]);
  }

  return variables;
}
