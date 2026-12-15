import Clipboard from '../../../core/llm-server/ui/js/dom/Clipboard.js';

export default class CopyButton {
  static FLASH_MS = 1500;

  static FLASH_LABEL = 'Copied!';

  static async flash(state, prop, text, flashLabel = CopyButton.FLASH_LABEL) {
    if (!(await Clipboard.copyText(text))) return false;
    const original = state[prop];
    state[prop] = flashLabel;
    setTimeout(() => { state[prop] = original; }, CopyButton.FLASH_MS);
    return true;
  }
}
