export interface DOMTemplate<GArguments extends readonly unknown[] = []> {
  (...args: GArguments): Node;
}
