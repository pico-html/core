import type { DynamicTemplateStringPartId } from '../dynamic-template-string-part-id.ts';

/**
 * A map from a dynamic part of a template string (represented as an ID) to its associated value.
 */
export type DynamicTemplateStringPartIdToValueMap = ReadonlyMap<
  DynamicTemplateStringPartId /* id */,
  unknown /* value */
>;
