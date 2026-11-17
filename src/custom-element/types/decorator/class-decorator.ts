import type { GenericAbstractConstructor } from '@xstd/constructor-types';

export interface ClassDecorator<GClass extends GenericAbstractConstructor> {
  (value: GClass, context: ClassDecoratorContext<GClass>): GClass | void;
}
