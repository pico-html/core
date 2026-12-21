import { virtualNodeProperty } from '../virtual-node-property.private.ts';

/**
 * Virtual `previousSibling` property of a `Node`.
 */
export const [getPreviousSibling, setPreviousSibling] = virtualNodeProperty('previousSibling');
