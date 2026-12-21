import { reactiveNodeProperty } from '../reactive-node-property.private.ts';

/**
 * Virtual `parentNode` property of a `Node`.
 */
export const [getParentNode, setParentNode] = reactiveNodeProperty('parentNode');
