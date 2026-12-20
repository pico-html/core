import {
  getFirstChild,
  setFirstChild,
} from '../../node/node/properties/first-child/first-child.ts';

export function syncDomTree(root: Node = document): void {
  const virtualFirstChild = getFirstChild(root);
  const firstChild = root.firstChild;

  // TODO improve
  if (virtualFirstChild !== firstChild) {
    setFirstChild(root, firstChild);
  }
}
