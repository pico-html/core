import { virtualNodeProperty } from '../virtual-node-property.private.ts';

/**
 * Virtual `firstChild` property of a `Node`.
 */
export const [getFirstChild, setFirstChild] = virtualNodeProperty('firstChild');
