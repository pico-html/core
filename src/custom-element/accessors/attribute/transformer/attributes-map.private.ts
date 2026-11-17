export interface SetInputFromAttributeValue<GThis extends HTMLElement> {
  (self: GThis, value: string | null): void;
}

export type AttributesMap = Map<string /* attribute name */, SetInputFromAttributeValue<any>>;

const ATTRIBUTES_MAP_KEY = Symbol('AttributesMap');

export function getOrInsertAttributesMap(context: {
  readonly metadata: DecoratorMetadata;
}): AttributesMap {
  let attributesMap: AttributesMap | undefined = Reflect.get(
    context.metadata,
    ATTRIBUTES_MAP_KEY,
  ) as AttributesMap | undefined;

  if (attributesMap === undefined) {
    attributesMap = new Map();
    Reflect.set(context.metadata, ATTRIBUTES_MAP_KEY, attributesMap);
  }

  return attributesMap;
}
