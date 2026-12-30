const DocumentParser = require('./DocumentParser');
const KnowledgePathExpander = require('./KnowledgePathExpander');

class RagDocumentImporter {
  static DEFAULT_SCOPE = 'kb';
  static DIALOG_OPTIONS = {
    title: 'Add documents to the knowledge base',
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Documents', extensions: DocumentParser.supportedExtensions().map((ext) => ext.slice(1)) }],
  };
  static FOLDER_DIALOG_OPTIONS = { title: 'Add a folder of documents to the knowledge base', properties: ['openDirectory'] };

  constructor(ragService, { getMainWindow, showOpenDialog } = {}) {
    this._rag = ragService;
    this._getMainWindow = typeof getMainWindow === 'function' ? getMainWindow : () => null;
    this._showOpenDialog = showOpenDialog || ((win, options) => require('electron').dialog.showOpenDialog(win, options));
  }

  pickAndIngest() {
    return this._pickAndIngest(RagDocumentImporter.DIALOG_OPTIONS);
  }

  pickFolderAndIngest() {
    return this._pickAndIngest(RagDocumentImporter.FOLDER_DIALOG_OPTIONS);
  }

  async addText(args = {}) {
    const result = await this._rag.ingestText({ title: args.title, text: args.text }, { scope: args.scope || RagDocumentImporter.DEFAULT_SCOPE });
    return { success: true, results: [{ path: String(args.title || '').trim() || 'Pasted text', ...result }] };
  }

  async _pickAndIngest(dialogOptions) {
    const picked = await this._showOpenDialog(this._getMainWindow() || null, dialogOptions);
    if (picked.canceled || !picked.filePaths.length) return { success: true, results: [], canceled: true };
    return { success: true, results: await this._ingestAll(picked.filePaths, RagDocumentImporter.DEFAULT_SCOPE) };
  }

  async ingest(args = {}) {
    const paths = RagDocumentImporter._pathsFrom(args);
    if (!paths.length) return { success: false, error: 'No path(s) provided.' };
    return { success: true, results: await this._ingestAll(paths, args.scope || RagDocumentImporter.DEFAULT_SCOPE) };
  }

  async _ingestAll(paths, scope) {
    const { files, emptyFolders } = KnowledgePathExpander.expand(paths);
    const results = emptyFolders.map((folder) => KnowledgePathExpander.emptyFolderResult(folder));
    for (const filePath of files) {
      results.push({ path: filePath, ...(await this._rag.ingestFile(filePath, { scope })) });
    }
    return results;
  }

  static _pathsFrom(args) {
    if (Array.isArray(args.paths)) return args.paths;
    return args.path ? [args.path] : [];
  }
}

module.exports = RagDocumentImporter;
