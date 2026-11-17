import type { AttributeTransformer } from '../../attribute-transformer.ts';

export const booleanAttributeTransformer: AttributeTransformer<boolean> = {
  parse: (input: string | null): boolean => {
    if (input === '' || input === 'true') {
      return true;
    } else if (input === null || input === 'false') {
      return false;
    } else {
      throw new Error(
        `Invalid conversion from attribute's value ${JSON.stringify(input)} to boolean.`,
      );
    }
  },
  serialize: (input: boolean): string | null => {
    return input ? '' : null;
  },
};
