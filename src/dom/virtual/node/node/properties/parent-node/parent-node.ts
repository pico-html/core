import { virtualNodeProperty } from '../virtual-node-property.private.ts';

/**
 * Virtual `parentNode` property of a `Node`.
 */
export const [getParentNode, setParentNode] = virtualNodeProperty('parentNode');
