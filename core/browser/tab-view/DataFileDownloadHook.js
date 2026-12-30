const fs = require('fs');
const os = require('os');
const path = require('path');
const DataFileRender = require('../DataFileRender');
const DocumentKind = require('../../shared/content/DocumentKind');
const DocumentText = require('../../shared/content/DocumentText');

class DataFileDownloadHook {
  static SESSION_FLAG = '__lumaDataFileHook';
  static PDF_TYPE = 'application/pdf';

  constructor({ registry, downloads, closeTab, documentText = DocumentText }) {
    this._registry = registry;
    this._downloads = downloads;
    this._closeTab = closeTab;
    this._documentText = documentText;
  }

  attach(entry) {
    this.install(entry.webContents.session);
    if (entry.silent) entry.webContents.on('did-finish-load', () => this._refetchViewedPdf(entry));
  }

  install(sess) {
    if (!sess || sess[DataFileDownloadHook.SESSION_FLAG]) return;
    sess[DataFileDownloadHook.SESSION_FLAG] = true;
    sess.on('will-download', (event, item, webContents) => this._onDownload(event, item, webContents));
  }

  _onDownload(event, item, webContents) {
    const info = DataFileDownloadHook._describe(item);
    if (!info) return;
    const savesFile = this._takeSaveRequest(webContents);
    if (this._isSilentTab(webContents)) this._handleAgentDownload(event, item, webContents, info);
    else if (!savesFile && DataFileRender.isRenderableDataFile(info)) this._renderInline(item, webContents, info);
    else this._trackRegular(item, webContents);
  }

  async _refetchViewedPdf(entry) {
    const webContents = entry.webContents;
    if (!entry.silent || !webContents || webContents.isDestroyed()) return;
    const url = DataFileDownloadHook._urlOf(webContents);
    if (!/^https?:/i.test(url) || entry._pdfRefetchedUrl === url) return;
    if (await DataFileDownloadHook._contentType(webContents) !== DataFileDownloadHook.PDF_TYPE || webContents.isDestroyed()) return;
    entry._pdfRefetchedUrl = url;
    try { webContents.downloadURL(url); } catch (err) { console.warn('[TabViewManager] PDF re-fetch failed:', err.message); }
  }

  static async _contentType(webContents) {
    try { return await webContents.executeJavaScript('document.contentType'); } catch (_) { return ''; }
  }

  static _describe(item) {
    try {
      return { mimeType: item.getMimeType(), filename: item.getFilename(), url: item.getURL() };
    } catch (_) {
      return null;
    }
  }

  saveNextAsFile(entry) {
    entry._savesNextDownload = true;
  }

  _takeSaveRequest(webContents) {
    const entry = webContents ? this._registry.get(this._registry.findIdByWebContents(webContents)) : null;
    const asked = !!(entry && entry._savesNextDownload);
    if (asked) entry._savesNextDownload = false;
    return asked;
  }

  _isSilentTab(webContents) {
    const tabId = webContents ? this._registry.findIdByWebContents(webContents) : null;
    const entry = tabId === null ? null : this._registry.get(tabId);
    return !!(entry && entry.silent);
  }

  _trackRegular(item, webContents) {
    try { this._downloads.track(item); } catch (_) {}
    this._closeBlankDownloadTab(webContents);
  }

  _closeBlankDownloadTab(webContents) {
    if (!webContents || webContents.isDestroyed()) return;
    const entry = this._registry.entries().find((tab) => tab.view && tab.view.webContents === webContents);
    if (!DataFileDownloadHook._isClosableDownloadTab(entry, webContents)) return;
    const visibleUserTabs = this._registry.entries().filter((tab) => tab.kind === 'user' && tab.isInStrip());
    if (visibleUserTabs.length <= 1) return;
    setTimeout(() => { try { this._closeTab(entry.id); } catch (_) {} }, 0);
  }

  static _isClosableDownloadTab(entry, webContents) {
    if (!entry || entry.pinned || entry.keepAlive || entry.silent || entry.kind !== 'user') return false;
    const committed = DataFileDownloadHook._committedCount(webContents);
    const url = DataFileDownloadHook._urlOf(webContents);
    return !(committed > 0 && url && url !== 'about:blank');
  }

  static _committedCount(webContents) {
    try {
      const nav = webContents.navigationHistory;
      return nav && typeof nav.length === 'function' ? nav.length() : 1;
    } catch (_) {
      return 1;
    }
  }

  static _urlOf(webContents) {
    try { return webContents.getURL(); } catch (_) { return ''; }
  }

  _renderInline(item, webContents, info) {
    this._divert(item, (state, tmpPath) => this._onDiverted(state, tmpPath, webContents, info));
  }

  _divert(item, onDone) {
    const tmpPath = path.join(os.tmpdir(), `luma-datafile-${Date.now()}-${Math.floor(Math.random() * 1e6)}`);
    try {
      item.setSavePath(tmpPath);
    } catch (_) {
      return false;
    }
    item.once('done', (_e, state) => onDone(state, tmpPath));
    return true;
  }

  _onDiverted(state, tmpPath, webContents, info) {
    const bytes = DataFileDownloadHook._consumeTempFile(state, tmpPath, webContents);
    if (bytes === null) return;
    const text = bytes.toString('utf8');
    const html = DataFileRender.buildDataFileHtml(text, {
      filename: info.filename, sourceUrl: info.url, byteLength: bytes.length,
    });
    this._loadRendered(webContents, html, info.url);
  }

  _handleAgentDownload(event, item, webContents, info) {
    const kind = DocumentKind.of({ contentType: info.mimeType, filename: info.filename, url: info.url });
    if (!kind) {
      DataFileDownloadHook._refuse(event);
    } else if (DataFileDownloadHook._bytesOf(item, 'getTotalBytes') > DocumentText.MAX_BYTES) {
      DataFileDownloadHook._refuse(event);
      setTimeout(() => this._showDocumentPage(webContents, info, DataFileDownloadHook._tooLargePage()), 0);
    } else if (!this._divertDocument(item, webContents, info)) {
      DataFileDownloadHook._refuse(event);
    }
  }

  static _refuse(event) {
    if (event && typeof event.preventDefault === 'function') event.preventDefault();
  }

  _divertDocument(item, webContents, info) {
    const size = { tooLarge: false };
    const diverted = this._divert(item, (state, tmpPath) => this._onDocumentDiverted(state, tmpPath, webContents, info, size));
    if (diverted) item.on('updated', () => DataFileDownloadHook._stopWhenTooLarge(item, size));
    return diverted;
  }

  static _stopWhenTooLarge(item, size) {
    if (size.tooLarge || DataFileDownloadHook._bytesOf(item, 'getReceivedBytes') <= DocumentText.MAX_BYTES) return;
    size.tooLarge = true;
    DataFileDownloadHook._cancel(item);
  }

  async _onDocumentDiverted(state, tmpPath, webContents, info, size) {
    const bytes = DataFileDownloadHook._consumeTempFile(size.tooLarge ? 'cancelled' : state, tmpPath, webContents);
    if (bytes === null && !size.tooLarge) return;
    const page = size.tooLarge ? DataFileDownloadHook._tooLargePage() : await this._readDocument(bytes, info);
    this._showDocumentPage(webContents, info, page);
  }

  _showDocumentPage(webContents, info, page) {
    if (!webContents || webContents.isDestroyed()) return;
    const html = DataFileRender.buildDocumentHtml(page.text, { filename: info.filename, summary: page.summary });
    this._loadRendered(webContents, html, info.url);
  }

  async _readDocument(bytes, info) {
    const labels = { contentType: info.mimeType, filename: info.filename, url: info.url };
    const kind = DocumentKind.of({ ...labels, bytes }) || DocumentKind.of(labels);
    try {
      const read = await this._documentText.read({ kind, bytes, contentType: info.mimeType, name: info.filename });
      if (read.ok) return { text: read.cutNote ? `${read.text}\n\n(${read.cutNote})` : read.text, summary: read.description };
      return { text: `This file ${read.message}.`, summary: 'could not be read' };
    } catch (err) {
      return { text: `This file could not be read (${err.message}).`, summary: 'could not be read' };
    }
  }

  static _tooLargePage() {
    const megabytes = Math.round(DocumentText.MAX_BYTES / (1024 * 1024));
    return { text: `This file is larger than the ${megabytes} MB limit for reading documents, so it was not downloaded.`, summary: 'too large' };
  }

  static _bytesOf(item, getter) {
    try { return Number(item[getter]()) || 0; } catch (_) { return 0; }
  }

  static _cancel(item) {
    try { item.cancel(); } catch (_) {}
  }

  static _consumeTempFile(state, tmpPath, webContents) {
    const cleanup = () => fs.promises.unlink(tmpPath).catch(() => {});
    if (state !== 'completed' || !webContents || webContents.isDestroyed()) { cleanup(); return null; }
    try {
      return fs.readFileSync(tmpPath);
    } catch (err) {
      console.warn('[TabViewManager] data-file render read failed:', err.message);
      return null;
    } finally {
      cleanup();
    }
  }

  _loadRendered(webContents, html, sourceUrl) {
    const tabId = this._registry.findIdByWebContents(webContents);
    const entry = tabId === null ? null : this._registry.get(tabId);
    if (entry) entry._renderedSourceUrl = sourceUrl;
    const dataUrl = `data:text/html;charset=utf-8;base64,${Buffer.from(html, 'utf8').toString('base64')}`;
    webContents.loadURL(dataUrl).catch((err) => {
      if (entry) entry._renderedSourceUrl = null;
      console.warn('[TabViewManager] data-file inline render failed:', err.message);
    });
  }
}

module.exports = DataFileDownloadHook;
