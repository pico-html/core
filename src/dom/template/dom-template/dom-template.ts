/**
 * A function generating a DOM `Node` when invoked.
 *
 * Templates are the building blocks of the rendering: they wrap a call to the `html`,
 * `svg` or `text` template strings, to one of the built-in helpers ({@link $if},
 * {@link $for}, {@link $switch} or {@link $reactiveTemplate}) — which all return `Node`s —
 * or to any custom function returning a `Node`.
 *
 * @template GArguments The arguments the template is invoked with.
 */
export interface DOMTemplate<GArguments extends readonly unknown[] = []> {
  (...args: GArguments): Node;
}
