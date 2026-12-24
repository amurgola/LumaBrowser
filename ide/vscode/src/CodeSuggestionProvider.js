'use strict';

const vscode = require('vscode');
const SessionStatus = require('./SessionStatus');

class CodeSuggestionProvider {
  static PAUSE_MS = 350;
  static DOCUMENTS = { scheme: 'file' };

  constructor({ session, editorContext, getSettings }) {
    this._session = session;
    this._editorContext = editorContext;
    this._getSettings = getSettings;
  }

  register() {
    return vscode.languages.registerInlineCompletionItemProvider(CodeSuggestionProvider.DOCUMENTS, this);
  }

  async provideInlineCompletionItems(document, position, _context, token) {
    if (!this._mayAsk()) return [];
    if (!(await CodeSuggestionProvider._pauseHeld(token))) return [];
    const suggestion = await this._session.suggestCode(this._codeAt(document, position), (drop) => token.onCancellationRequested(drop));
    if (!suggestion || token.isCancellationRequested) return [];
    return [new vscode.InlineCompletionItem(suggestion, new vscode.Range(position, position))];
  }

  _mayAsk() {
    if (this._getSettings().inlineSuggestions === false) return false;
    if (this._session.status === SessionStatus.OFFLINE) this._session.connect({ startIfNeeded: false });
    return this._session.canAsk();
  }

  static _pauseHeld(token) {
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(!token.isCancellationRequested), CodeSuggestionProvider.PAUSE_MS);
      token.onCancellationRequested(() => { clearTimeout(timer); resolve(false); });
    });
  }

  _codeAt(document, position) {
    const offset = document.offsetAt(position);
    const text = document.getText();
    return {
      path: this._editorContext.relative(document.uri.fsPath),
      language: document.languageId,
      before: text.slice(0, offset),
      after: text.slice(offset),
    };
  }
}

module.exports = CodeSuggestionProvider;
