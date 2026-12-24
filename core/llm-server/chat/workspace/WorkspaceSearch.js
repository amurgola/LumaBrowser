const CodeSearch = require('../../../shell/CodeSearch');

class WorkspaceSearch {
  static MAX_FILES = 20000;
  static MAX_MATCHES = 500;
  static MAX_LINE_CHARS = 240;
  static NO_FOLDER = 'This conversation has no code folder.';
  static REGEX_SPECIALS = /[.*+?^${}()|[\]\\]/g;

  constructor({ workspaceFiles, codeSearch = new CodeSearch() }) {
    this._workspaceFiles = workspaceFiles;
    this._codeSearch = codeSearch;
  }

  async files(conversationId) {
    const root = this._rootOf(conversationId);
    const found = await this._codeSearch.find(root, { maxResults: WorkspaceSearch.MAX_FILES });
    return { success: true, files: found.files, truncated: !!found.limitReached };
  }

  async grep(conversationId, query) {
    const root = this._rootOf(conversationId);
    const pattern = WorkspaceSearch.patternOf(query);
    const ignoreCase = !(query && query.matchCase);
    const found = await this._codeSearch.grep(root, { pattern, ignoreCase, maxMatches: WorkspaceSearch.MAX_MATCHES });
    const finder = WorkspaceSearch._finder(pattern, ignoreCase);
    return { success: true, matches: found.matches.map((match) => WorkspaceSearch._match(match, finder)), truncated: !!found.limitReached };
  }

  static patternOf(query) {
    const text = String((query && query.text) || '');
    if (!text) throw new Error('Type something to search for.');
    const source = query.regex ? text : text.replace(WorkspaceSearch.REGEX_SPECIALS, '\\$&');
    return query.wholeWord ? `\\b(?:${source})\\b` : source;
  }

  _rootOf(conversationId) {
    const info = this._workspaceFiles.resolveRoot(conversationId);
    if (!info) throw new Error(WorkspaceSearch.NO_FOLDER);
    return info.root;
  }

  static _finder(pattern, ignoreCase) {
    try {
      return new RegExp(pattern, ignoreCase ? 'i' : '');
    } catch (_) {
      return null;
    }
  }

  static _match({ file, line, text }, finder) {
    const full = String(text || '');
    const hit = finder ? finder.exec(full) : null;
    const at = hit ? hit.index : -1;
    const shown = WorkspaceSearch._around(full, at);
    return { path: file, line, column: at + 1, text: shown.text, matchStart: shown.matchStart, matchLength: hit ? hit[0].length : 0 };
  }

  static _around(full, at) {
    const max = WorkspaceSearch.MAX_LINE_CHARS;
    const leading = full.length - full.trimStart().length;
    const from = at > max - 40 ? at - 40 : Math.min(leading, Math.max(0, at));
    const text = full.slice(from, from + max);
    return { text, matchStart: at < 0 ? -1 : at - from };
  }
}

module.exports = WorkspaceSearch;
