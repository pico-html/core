/**
 * A function generating a DOM `Node` when invoked.
 *
 * Templates are the building blocks of the rendering: they are created by the `html`,
 * `svg` and `text` template strings, by the built-in templates ({@link $if},
 * {@link $for}, {@link $switch} and {@link $reactiveTemplate}), or by any custom
 * function returning a `Node`.
 *
 * @template GArguments The arguments the template is invoked with.
 */
export interface DOMTemplate<GArguments extends readonly unknown[] = []> {
  (...args: GArguments): Node;
}
