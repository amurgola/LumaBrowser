const NotesTabs = require('./NotesTabs');
const NoteService = require('./vault/NoteService');
const VaultLocation = require('./vault/VaultLocation');
const VaultRepository = require('./vault/VaultRepository');
const NoteMentionFeature = require('./mentions/NoteMentionFeature');

class NotesExtension {
  static NEEDS_CORE_EDITOR = 'Notes needs a LumaBrowser version with the built-in editor. Update the app.';

  constructor({ userDataDir } = {}) {
    this._userDataDir = userDataDir;
    this._api = null;
  }

  activate(context) {
    if (!context.textEditor) throw new Error(NotesExtension.NEEDS_CORE_EDITOR);
    const location = new VaultLocation({ db: context.db || null, ...(this._userDataDir ? { userDataDir: this._userDataDir } : {}) });
    const notes = new NoteService({ repository: new VaultRepository(location.folder()) });
    const gatewayInfo = { baseUrl: null };
    const tabs = new NotesTabs({ browser: context.browser, gatewayInfo });
    context.textEditor.registerFeature(new NoteMentionFeature({ notes }).contract());
    context.ipc.handle('open', () => tabs.open());
    this._api = { notes, tabs, gatewayInfo };
    return this._api;
  }

  deactivate() {
    this._api = null;
  }

  getApi() {
    return this._api;
  }
}

module.exports = NotesExtension;
