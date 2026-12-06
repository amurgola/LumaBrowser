class ImageSetupFocus {
  static PAGE = 'image';

  static DIALOGS = Object.freeze(['tune', 'loras']);

  constructor({ llmServerService = null } = {}) {
    this._llmServer = llmServerService;
    this._pending = null;
  }

  open({ modelId = null, dialog = null } = {}) {
    this._pending = { modelId: modelId ? String(modelId) : null, dialog: ImageSetupFocus._dialog(modelId, dialog) };
    if (!this._llmServer || typeof this._llmServer.openSetup !== 'function') return false;
    return !!this._llmServer.openSetup({ page: ImageSetupFocus.PAGE });
  }

  take() {
    const focus = this._pending;
    this._pending = null;
    return focus;
  }

  static _dialog(modelId, dialog) {
    return modelId && ImageSetupFocus.DIALOGS.includes(dialog) ? dialog : null;
  }
}

module.exports = ImageSetupFocus;
