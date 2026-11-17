import type { ClassAccessorDecorator } from '../../types/decorator/class-accessor-decorator.ts';
import type { AttributeTransformer } from './transformer/attribute-transformer.ts';
import { getOrInsertAttributesMap } from './transformer/attributes-map.private.ts';
import { booleanAttributeTransformer } from './transformer/built-in/boolean/boolean-attribute-transformer.ts';
import { optionalNumberAttributeTransformer } from './transformer/built-in/number/optional-number-attribute-transformer.ts';
import { requiredNumberAttributeTransformer } from './transformer/built-in/number/required-number-attribute-transformer.ts';
import { optionalStringAttributeTransformer } from './transformer/built-in/string/optional-string-attribute-transformer.ts';
import { requiredStringAttributeTransformer } from './transformer/built-in/string/required-string-attribute-transformer.ts';

/* BASE */

export interface AttributeDecoratorSharedOptions<GValue> extends AttributeTransformer<GValue> {
  readonly name?: string;
}

export interface OptionalAttributeDecoratorOptions<GValue> extends AttributeDecoratorSharedOptions<
  GValue | undefined
> {
  readonly required?: false;
}

export interface RequiredAttributeDecoratorOptions<
  GValue,
> extends AttributeDecoratorSharedOptions<GValue> {
  readonly required: true;
}

function attributeDecorator<GThis extends HTMLElement, GValue>({
  serialize,
  parse,
  name,
  required = false,
}:
  | OptionalAttributeDecoratorOptions<GValue>
  | RequiredAttributeDecoratorOptions<GValue>): ClassAccessorDecorator<GThis, GValue> {
  return (
    { get, set }: ClassAccessorDecoratorTarget<GThis, GValue>,
    context: ClassAccessorDecoratorContext<GThis, GValue>,
  ): ClassAccessorDecoratorResult<GThis, GValue> | void => {
    if (context.kind !== 'accessor') {
      throw new Error('Attribute decorator can only be used on accessors');
    }

    let attributeName: string;

    if (name === undefined) {
      if (typeof context.name === 'string') {
        attributeName = context.private ? context.name.slice(1) : context.name;
      } else {
        throw new Error('context.name is not a string');
      }
    } else {
      attributeName = name;
    }

    const initialized: WeakSet<GThis> = new WeakSet();
    const updating: WeakSet<GThis> = new WeakSet();

    getOrInsertAttributesMap(context).set(
      attributeName,
      (self: GThis, value: string | null): void => {
        if (!updating.has(self)) {
          context.access.set(self, parse(value) as GValue);
        }
      },
    );

    const updateAttributeValue = (self: GThis, value: GValue): void => {
      try {
        updating.add(self);
        const attributeValue: string | null = serialize(value);
        if (attributeValue === null) {
          self.removeAttribute(attributeName);
        } else {
          self.setAttribute(attributeName, attributeValue);
        }
      } finally {
        updating.delete(self);
      }
    };

    return {
      get(this: GThis): GValue {
        return get.call(this);
      },
      set(this: GThis, value: GValue): void {
        initialized.add(this);
        set.call(this, value);
        updateAttributeValue(this, value);
      },
      init(this: GThis, value: GValue): GValue {
        // defer check and update after component initialization
        queueMicrotask((): void => {
          if (!initialized.has(this)) {
            if (required && value === undefined) {
              throw new Error(
                `<${this.tagName.toLowerCase()}>: missing required attribute ${JSON.stringify(attributeName)}.`,
              );
            }
            initialized.add(this);
            updateAttributeValue(this, value);
          }
        });
        return value;
      },
    };
  };
}

/* BOOLEAN */

export interface BooleanAttributeOptions extends Omit<
  AttributeDecoratorSharedOptions<boolean>,
  keyof AttributeTransformer<boolean> | 'required'
> {}

/* TYPED */

export interface OptionalTypedAttributeOptions<GValue> extends Omit<
  OptionalAttributeDecoratorOptions<GValue>,
  keyof AttributeTransformer<GValue>
> {}

export interface RequiredTypedAttributeOptions<GValue> extends Omit<
  RequiredAttributeDecoratorOptions<GValue>,
  keyof AttributeTransformer<GValue>
> {}

/* DECORATOR */

/**
 * A decorator used to link a property with a Custom Element attribute.
 *
 * @example
 *
 * ```ts
 * @Component({
 *   name: 'demo-component',
 * })
 * export class DecoComponent extends HTMLElement {
 *   @Attribute.number({
 *     required: true,
 *   })
 *   accessor width!: number;
 * }
 *
 * const elt = document.createElement('demo-component') as DecoComponent;
 * elt.setAttribute('width', '150');
 * console.log(elt.width); // => 150
 *
 * elt.width = 200;
 * console.log(elt.getAttribute('width')); // => 200
 * ```
 *
 * The decorator accepts two different options:
 *
 * - without `required`: the attribute becomes optional, thus, the property may be undefined, and it must be visible in its type.
 * - with `required`: the attribute becomes required, thus, the property cannot be undefined (or intensionally specified by the consumer),
 *   and an error is thrown if the consumer does not provide an attribute value on the component initialization, or if the property has no default.
 *
 * The options must provide an `AttributeTransformer`: a way to parse and serialize the attribute's value (string | null) to a plain value.
 *
 * Helpers are provided for the most common attribute transformers.
 */
export interface AttributeDecorator {
  <GThis extends HTMLElement, GValue>(
    options: OptionalAttributeDecoratorOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue | undefined>;
  <GThis extends HTMLElement, GValue>(
    options: RequiredAttributeDecoratorOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue>;

  boolean<GThis extends HTMLElement>(
    options?: BooleanAttributeOptions,
  ): ClassAccessorDecorator<GThis, boolean>;

  number<GThis extends HTMLElement, GValue extends number>(
    options?: OptionalTypedAttributeOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue | undefined>;
  number<GThis extends HTMLElement, GValue extends number>(
    options: RequiredTypedAttributeOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue>;

  string<GThis extends HTMLElement, GValue extends string>(
    options?: OptionalTypedAttributeOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue | undefined>;
  string<GThis extends HTMLElement, GValue extends string>(
    options: RequiredTypedAttributeOptions<GValue>,
  ): ClassAccessorDecorator<GThis, GValue>;
}

/**
 * @see AttributeDecorator
 */
export const Attribute: AttributeDecorator = Object.assign(attributeDecorator, {
  boolean<GThis extends HTMLElement>(
    options?: BooleanAttributeOptions,
  ): ClassAccessorDecorator<GThis, boolean> {
    return attributeDecorator<GThis, boolean>({
      required: true,
      ...options,
      ...booleanAttributeTransformer,
    });
  },
  number<GThis extends HTMLElement>({
    required = false,
    ...options
  }:
    | OptionalTypedAttributeOptions<number>
    | RequiredTypedAttributeOptions<number> = {}): ClassAccessorDecorator<GThis, number> {
    return attributeDecorator<GThis, number>({
      required,
      ...options,
      ...(required ? requiredNumberAttributeTransformer : optionalNumberAttributeTransformer),
    } as RequiredAttributeDecoratorOptions<number>);
  },
  string<GThis extends HTMLElement>({
    required = false,
    ...options
  }:
    | OptionalTypedAttributeOptions<string>
    | RequiredTypedAttributeOptions<string> = {}): ClassAccessorDecorator<GThis, string> {
    return attributeDecorator<GThis, string>({
      required,
      ...options,
      ...(required ? requiredStringAttributeTransformer : optionalStringAttributeTransformer),
    } as RequiredAttributeDecoratorOptions<string>);
  },
}) as AttributeDecorator;
