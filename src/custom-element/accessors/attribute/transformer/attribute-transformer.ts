export interface AttributeTransformer<GValue> {
  readonly parse: ParseAttribute<GValue>;
  readonly serialize: SerializeAttribute<GValue>;
}

export interface ParseAttribute<GValue> {
  (input: string | null): GValue;
}

export interface SerializeAttribute<GValue> {
  (input: GValue): string | null;
}
