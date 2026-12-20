import { uid } from '../../../libs/uid/uid.private.ts';

/**
 * A virtual `Fragment` node: a transparent container used to group children.
 */
export class Fragment extends Comment implements Node {
  constructor(name: string = `frag:${uid()}`) {
    super(name);
  }
}
