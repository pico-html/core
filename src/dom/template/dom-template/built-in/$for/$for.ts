import { effectScope, signal, type Signal, type WritableSignal } from '@xstd/signal';
import type { UndoFunction } from '@xstd/undo-function';
import { batchUntracked } from '../../../../../libs/signal/batch-untracked/batch-untracked.private.ts';
import { uid } from '../../../../../libs/uid/uid.private.ts';
import { weakEffect } from '../../../../../libs/weak/weak-effect/weak-effect.ts';
import { isDocumentFragmentNode } from '../../../../virtual/document-fragment/is-document-fragment-node.ts';
import { createFragment } from '../../../../virtual/fragment/create-fragment.ts';
import { Fragment } from '../../../../virtual/fragment/fragment.ts';
import { appendChild } from '../../../../virtual/node/node/methods/append-child/append-child.ts';
import { insertBefore } from '../../../../virtual/node/node/methods/insert-before/insert-before.ts';
import { removeChild } from '../../../../virtual/node/node/methods/remove-child/remove-child.ts';
import { getFirstChild } from '../../../../virtual/node/node/properties/first-child/first-child.ts';
import { getNextSibling } from '../../../../virtual/node/node/properties/next-sibling/next-sibling.ts';
import { getParentNode } from '../../../../virtual/node/node/properties/parent-node/parent-node.ts';
import type { DOMTemplate } from '../../dom-template.ts';

export type PicoForLoopTemplateFunction<GItem> = DOMTemplate<
  [item: GItem, ctx: PicoForLoopTemplateContext]
>;

export interface PicoForLoopTemplateContext {
  readonly index: Signal<number>;
}

export interface PicoForLoopOptions<GItem> {
  readonly track?: PicoForLoopTrackFunction<GItem>;
}

export interface PicoForLoopTrackFunction<GItem> {
  (item: GItem): unknown;
}

const DEFAULT_FOR_TRACK_FUNCTION: PicoForLoopTrackFunction<unknown> = (item: unknown): unknown =>
  item;

/**
 * Creates a dynamic DOM template that iterates over a signal of items and generates corresponding DOM structures
 * using a template function. The rendered output is updated reactively whenever the signal of items changes.
 */
export function $for<GItem>(
  items: Signal<Iterable<GItem>>,
  template: PicoForLoopTemplateFunction<GItem>,
  { track = DEFAULT_FOR_TRACK_FUNCTION }: PicoForLoopOptions<GItem> = {},
): Fragment {
  const container: Fragment = createFragment(`for:${uid()}`);

  interface ForLoopEntry {
    readonly node: WeakRef<Node>;
    readonly index: WritableSignal<number>;
    readonly cleanup: UndoFunction;
  }

  // a map from a "tracked" value to the list of entries associated with it
  let currentMappedEntries: Map<unknown, ForLoopEntry[]> = new Map();
  let cleanupScheduled: boolean = false;

  // /!\ the cleanup is defined in this scope, and not inside the effect callback below:
  // the effect callback context would otherwise retain the container (captured by its
  // inner closures), breaking the weak pattern (the container would never be collected).
  const cleanup = (): void => {
    cleanupScheduled = true;

    queueMicrotask((): void => {
      if (cleanupScheduled) {
        cleanupScheduled = false;

        for (const currentIterationEntries of currentMappedEntries.values()) {
          for (const entry of currentIterationEntries) {
            entry.cleanup();
          }
        }

        currentMappedEntries.clear();
      }
    });
  };

  weakEffect((container: Fragment): UndoFunction => {
    const _items: Iterable<GItem> = items();

    cleanupScheduled = false;

    batchUntracked<void>((): void => {
      const nextMappedEntries: Map<unknown, ForLoopEntry[]> = new Map();
      // ordered list of entries to insert
      const nextEntries: ForLoopEntry[] = [];

      // for each item
      let index: number = 0;
      for (const item of _items) {
        const trackValue: unknown = track(item);

        // the list of entries for the current iteration
        let iterationCurrentEntries: ForLoopEntry[] | undefined =
          currentMappedEntries.get(trackValue);
        let entry: ForLoopEntry;

        if (iterationCurrentEntries === undefined) {
          // => new entry

          const iterationIndex: WritableSignal<number> = signal(index);

          let iterationNode!: Node;

          const cleanup: UndoFunction = effectScope((): void => {
            iterationNode = template(item, {
              index: iterationIndex.asReadonly(),
            });
          });

          if (isDocumentFragmentNode(iterationNode)) {
            const iterationContainer: Fragment = createFragment(`for:item:${uid()}`);
            appendChild(iterationContainer, iterationNode);
            iterationNode = iterationContainer;
          }

          entry = {
            node: new WeakRef<Node>(iterationNode),
            index: iterationIndex,
            cleanup,
          };
        } else {
          // => recycle previous entry

          entry = iterationCurrentEntries.shift()!;
          entry.index.set(index);
          if (iterationCurrentEntries.length === 0) {
            currentMappedEntries.delete(trackValue);
          }
        }

        nextEntries.push(entry);

        let nextIterationEntries: ForLoopEntry[] | undefined = nextMappedEntries.get(trackValue);

        if (nextIterationEntries === undefined) {
          nextIterationEntries = [entry];
          nextMappedEntries.set(trackValue, nextIterationEntries);
        } else {
          nextIterationEntries.push(entry);
        }

        index++;
      }

      // detach nodes that are no more used
      for (const currentIterationEntries of currentMappedEntries.values()) {
        for (const entry of currentIterationEntries) {
          entry.cleanup();
          const node: Node | undefined = entry.node.deref();
          if (node !== undefined && getParentNode(node) !== null) {
            removeChild(getParentNode(node)!, node);
          }
        }
      }

      let referenceNode: Node | null = getFirstChild(container);

      // insert nodes in order
      for (let i: number = 0; i < nextEntries.length; i++) {
        const node: Node | undefined = nextEntries[i].node.deref();
        if (node !== undefined) {
          if (
            referenceNode === null ||
            (getNextSibling(node) !== referenceNode && node !== referenceNode)
          ) {
            insertBefore(container, node, referenceNode);
          } else if (referenceNode !== null) {
            referenceNode = getNextSibling(referenceNode);
          }
        }
      }

      currentMappedEntries = nextMappedEntries;
    });

    return cleanup;
  }, container);

  return container;
}
