export interface ClassFieldDecorator<GThis, GValue> {
  (
    value: undefined,
    context: ClassFieldDecoratorContext<GThis, GValue>,
  ): ClassFieldDecoratorInitializer<GThis, GValue> | void;
}

export interface ClassFieldDecoratorInitializer<GThis, GValue> {
  (this: GThis, initialValue: GValue): GValue;
}
