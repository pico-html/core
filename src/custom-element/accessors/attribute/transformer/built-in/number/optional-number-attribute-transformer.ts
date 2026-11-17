import type { AttributeTransformer } from '../../attribute-transformer.ts';

export const optionalNumberAttributeTransformer: AttributeTransformer<number | undefined> = {
  parse: (input: string | null): number | undefined => {
    return input === null ? undefined : Number(input);
  },
  serialize: (input: number | undefined): string | null => {
    return input === undefined ? null : String(input);
  },
};
