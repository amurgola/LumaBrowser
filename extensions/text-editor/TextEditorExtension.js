const EditorTabs = require('./EditorTabs');
const HubMentionFeature = require('./mentions/HubMentionFeature');
const DocumentSchema = require('./documents/DocumentSchema');
const DocumentService = require('./documents/DocumentService');
const WritingContext = require('./writing/WritingContext');
const WritingFeature = require('./writing/WritingFeature');

class TextEditorExtension {
  static NEEDS_CORE_EDITOR = 'This Text Editor add-on needs a LumaBrowser version with the built-in editor. Update the app.';

  constructor({ writingDelayMs } = {}) {
    this._writingDelayMs = writingDelayMs;
    this._api = null;
  }

  activate(context) {
    if (!context.textEditor) throw new Error(TextEditorExtension.NEEDS_CORE_EDITOR);
    const gatewayInfo = { baseUrl: null };
    const tabs = new EditorTabs({ browser: context.browser, gatewayInfo });
    const { documents, writing } = this._documents(context);
    this._registerFeatures(context, writing);
    context.ipc.handle('open', () => tabs.open());
    this._api = { tabs, documents, writing, gatewayInfo };
    return this._api;
  }

  deactivate() {
    if (this._api && this._api.writing) this._api.writing.indexer.stop();
    this._api = null;
  }

  getApi() {
    return this._api;
  }

  _registerFeatures(context, writing) {
    const hub = () => (context.extensions ? context.extensions['personal-hub'] || null : null);
    if (writing) context.textEditor.registerFeature(new WritingFeature(writing).contract());
    context.textEditor.registerFeature(new HubMentionFeature({ hub }).contract());
  }

  _documents(context) {
    if (!context.db) return { documents: null, writing: null };
    DocumentSchema.ensure(context.db);
    const writing = new WritingContext({ db: context.db, chat: context.chat, delayMs: this._writingDelayMs });
    const documents = new DocumentService({
      db: context.db,
      onTextSaved: (id) => writing.indexer.schedule(id),
      onKindChosen: (id) => writing.indexer.restart(id),
      onRemoved: (id) => writing.indexer.forget(id),
    });
    writing.attach(documents);
    return { documents, writing };
  }
}

module.exports = TextEditorExtension;
