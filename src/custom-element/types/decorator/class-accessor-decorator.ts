export interface ClassAccessorDecorator<GThis, GValue> {
  (
    value: ClassAccessorDecoratorTarget<GThis, GValue>,
    context: ClassAccessorDecoratorContext<GThis, GValue>,
  ): ClassAccessorDecoratorResult<GThis, GValue> | void;
}
