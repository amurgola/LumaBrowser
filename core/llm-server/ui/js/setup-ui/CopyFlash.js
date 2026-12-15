import Clipboard from '../dom/Clipboard.js';

export default class CopyFlash {
  static MS = 1500;

  static async copy(target, prop, text) {
    const ok = await Clipboard.copyText(text);
    const original = target[prop];
    target[prop] = ok ? 'Copied' : 'Copy failed';
    setTimeout(() => { target[prop] = original; }, CopyFlash.MS);
    return ok;
  }
}
