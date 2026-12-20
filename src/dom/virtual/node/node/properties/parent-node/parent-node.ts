import { virtualNodeProperty } from '../virtual-node-property.private.ts';

export const [getParentNode, setParentNode] = virtualNodeProperty('parentNode');
