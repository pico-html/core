import type { DynamicTemplateStringPartId } from '../../../dynamic-template-string-part-id.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../dynamic-template-string-part-id-to-value-map.ts';

/**
 * Maps each template string value to the id of its dynamic part (its position).
 *
 * @param values The values of a template string, in order.
 * @returns A map from each value position to its value.
 */
export function generateDynamicTemplateStringPartIdToValueMapFromTemplateStringValues(
  values: readonly unknown[],
): DynamicTemplateStringPartIdToValueMap {
  const variables: Map<DynamicTemplateStringPartId /* id */, unknown /* value */> = new Map();

  for (let i: number = 0; i < values.length; i++) {
    variables.set(i, values[i]);
  }

  return variables;
}
