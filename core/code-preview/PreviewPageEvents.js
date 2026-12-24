class PreviewPageEvents {
  static ABORTED = -3;
  static LEVELS = { error: 'error', warning: 'warning' };

  constructor({ send, pathFor }) {
    this._send = send;
    this._pathFor = pathFor;
  }

  watch(webContents) {
    const handlers = this._handlersFor(webContents);
    for (const [name, handler] of Object.entries(handlers)) webContents.on(name, handler);
    return () => {
      for (const [name, handler] of Object.entries(handlers)) {
        try { webContents.removeListener(name, handler); } catch (_) {}
      }
    };
  }

  _handlersFor(webContents) {
    const page = () => this._send({ type: 'page', url: PreviewPageEvents._urlOf(webContents), title: PreviewPageEvents._titleOf(webContents) });
    return {
      'console-message': (details) => this._onConsole(details),
      'did-start-navigation': (details) => { if (PreviewPageEvents._isNewDocument(details)) this._send({ type: 'navigating', url: details.url }); },
      'did-start-loading': () => this._send({ type: 'loading', loading: true }),
      'did-stop-loading': () => { this._send({ type: 'loading', loading: false }); page(); },
      'did-navigate': page,
      'did-navigate-in-page': page,
      'page-title-updated': page,
      'did-fail-load': (_event, code, description, url, isMainFrame) => this._onFailedLoad(code, description, url, isMainFrame),
      'render-process-gone': () => this._send({ type: 'console', level: 'error', message: 'The page crashed.', url: '', path: '', line: 0 }),
    };
  }

  _onConsole({ level, message, lineNumber, sourceId }) {
    this._send({
      type: 'console',
      level: PreviewPageEvents.LEVELS[level] || 'log',
      message: String(message == null ? '' : message),
      url: String(sourceId || ''),
      path: this._pathFor(sourceId),
      line: Number(lineNumber) > 0 ? Number(lineNumber) : 0,
    });
  }

  _onFailedLoad(code, description, url, isMainFrame) {
    if (!isMainFrame || code === PreviewPageEvents.ABORTED) return;
    this._send({ type: 'console', level: 'error', message: `Could not load ${url}: ${description || code}`, url: String(url || ''), path: '', line: 0 });
  }

  static _isNewDocument(details) {
    return !!details && details.isMainFrame !== false && !details.isSameDocument;
  }

  static _urlOf(webContents) {
    try { return webContents.getURL(); } catch (_) { return ''; }
  }

  static _titleOf(webContents) {
    try { return webContents.getTitle(); } catch (_) { return ''; }
  }
}

module.exports = PreviewPageEvents;
