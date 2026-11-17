import type { AttributeTransformer } from '../../attribute-transformer.ts';

export const requiredStringAttributeTransformer: AttributeTransformer<string> = {
  parse: (input: string | null): string => {
    if (input === null) {
      throw new Error('Missing required attribute.');
    }
    return input;
  },
  serialize: (input: string): string | null => {
    return input;
  },
};
