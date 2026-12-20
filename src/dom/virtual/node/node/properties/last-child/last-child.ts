import { virtualNodeProperty } from '../virtual-node-property.private.ts';

/**
 * Virtual `lastChild` property of a `Node`.
 */
export const [getLastChild, setLastChild] = virtualNodeProperty('lastChild');
