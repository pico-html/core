export interface ClassGetterDecoratorGetter<GThis, GValue> {
  (this: GThis): GValue;
}

export interface ClassGetterDecorator<GThis, GValue> {
  (
    value: ClassGetterDecoratorGetter<GThis, GValue>,
    context: ClassGetterDecoratorContext<GThis, GValue>,
  ): ClassGetterDecoratorGetter<GThis, GValue> | void;
}
