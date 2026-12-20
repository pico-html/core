import { uid } from '../../../libs/uid/uid.ts';

export class Fragment extends Comment implements Node {
  constructor(name: string = `frag:${uid()}`) {
    super(name);
  }
}
