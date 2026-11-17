import type { AttributeTransformer } from '../../attribute-transformer.ts';

export const optionalStringAttributeTransformer: AttributeTransformer<string | undefined> = {
  parse: (input: string | null): string | undefined => {
    return input === null ? undefined : input;
  },
  serialize: (input: string | undefined): string | null => {
    return input === undefined ? null : input;
  },
};
