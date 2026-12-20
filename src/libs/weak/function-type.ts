export interface FunctionType<GArguments extends readonly unknown[], GReturn> {
  (...args: GArguments): GReturn;
}
