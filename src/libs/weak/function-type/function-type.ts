/**
 * A function, typed by its arguments and return value.
 */
export interface FunctionType<GArguments extends readonly unknown[], GReturn> {
  (...args: GArguments): GReturn;
}
