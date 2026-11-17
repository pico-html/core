import type { DynamicTemplateStringPartId } from '../../../dynamic-template-string-part-id.ts';
import type { DynamicTemplateStringPartIdToValueMap } from '../../dynamic-template-string-part-id-to-value-map.ts';

/**
 * Retrieves the value associated with a specific dynamic part of a template string (represented by an ID), from the provided map.
 *
 * @param {DynamicTemplateStringPartIdToValueMap} variables A map containing variable IDs and their corresponding values.
 * @param {number} id The ID of the variable whose value needs to be retrieved.
 * @returns {unknown} The value associated with the specified variable ID.
 * @throws {Error} Throws an error if the specified variable ID does not exist in the map.
 */
export function getDynamicTemplateStringPartValue(
  variables: DynamicTemplateStringPartIdToValueMap,
  id: DynamicTemplateStringPartId,
): unknown {
  if (!variables.has(id)) {
    throw new Error(`Template key with id ${id} does not exist.`);
  }

  return variables.get(id)!;
}
