export interface ClassSetterDecoratorSetter<GThis, GValue> {
  (this: GThis, value: GValue): void;
}

export interface ClassSetterDecorator<GThis, GValue> {
  (
    value: ClassSetterDecoratorSetter<GThis, GValue>,
    context: ClassSetterDecoratorContext<GThis, GValue>,
  ): ClassSetterDecoratorSetter<GThis, GValue> | void;
}
