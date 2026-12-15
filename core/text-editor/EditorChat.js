const ExtensionGlobals = require('../shell/extensions/ExtensionGlobals');

class EditorChat {
  static UNAVAILABLE = 'The chat models are not ready yet.';

  constructor({ getRouter = ExtensionGlobals.chatRouter } = {}) {
    this._getRouter = getRouter;
  }

  async complete(options = {}) {
    const router = this._getRouter();
    if (!router || typeof router.complete !== 'function') return { error: EditorChat.UNAVAILABLE };
    try {
      return await router.complete(options);
    } catch (error) {
      return { error: (error && error.message) || 'The model call failed.' };
    }
  }
}

module.exports = EditorChat;
