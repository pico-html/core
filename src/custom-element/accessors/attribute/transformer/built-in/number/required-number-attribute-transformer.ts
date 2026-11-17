import type { AttributeTransformer } from '../../attribute-transformer.ts';

export const requiredNumberAttributeTransformer: AttributeTransformer<number> = {
  parse: (input: string | null): number => {
    if (input === null) {
      throw new Error('Missing required attribute.');
    }
    return Number(input);
  },
  serialize: (input: number): string | null => {
    return String(input);
  },
};
