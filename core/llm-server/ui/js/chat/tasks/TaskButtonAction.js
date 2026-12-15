export default class TaskButtonAction {
  static RESTORE_MS = 2500;

  static async run(button, call, opts) {
    const face = { icon: button.icon, text: button.text };
    if (!opts.keepEnabled) button.busy = true;
    let result = null;
    try { result = await call(); } catch (_) { result = null; }
    if (!result || !result.success) {
      TaskButtonAction._showFailure(button, (result && result.error) || opts.fallback, opts, face);
      return null;
    }
    if (opts.onSuccess) await opts.onSuccess(result);
    return result;
  }

  static flash(button, icon, text) {
    const face = { icon: button.icon, text: button.text };
    button.icon = icon;
    button.text = text;
    setTimeout(() => { button.icon = face.icon; button.text = face.text; }, TaskButtonAction.FLASH_MS);
  }

  static FLASH_MS = 1500;

  static _showFailure(button, reason, opts, face) {
    button.icon = opts.plainText ? '' : 'x';
    button.text = reason;
    if (!opts.restore) return;
    setTimeout(() => {
      button.icon = face.icon;
      button.text = face.text;
      button.busy = false;
    }, TaskButtonAction.RESTORE_MS);
  }
}
