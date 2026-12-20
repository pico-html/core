import { virtualNodeProperty } from '../virtual-node-property.private.ts';

/**
 * Virtual `nextSibling` property of a `Node`.
 */
export const [getNextSibling, setNextSibling] = virtualNodeProperty('nextSibling');
