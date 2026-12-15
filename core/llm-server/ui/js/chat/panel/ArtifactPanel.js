import ChatIcons from '../ChatIcons.js';
import ResonantView from '../../resonant/ResonantView.js';
import ShareLinks from '../common/ShareLinks.js';
import MonacoLanguages from '../../monaco/MonacoLanguages.js';
import ArtifactDownloader from './ArtifactDownloader.js';
import PanelDocuments from './PanelDocuments.js';
import PanelResizer from './PanelResizer.js';
import MediaViewer from './media/MediaViewer.js';

export default class ArtifactPanel {
  static MEDIA = {
    image: { doc: PanelDocuments.image, title: 'Image', fail: 'Failed to load image.' },
    video: { doc: PanelDocuments.video, title: 'Video', fail: 'Failed to load video.' },
    audio: { doc: PanelDocuments.audio, title: 'Audio', fail: 'Failed to load audio.' },
  };

  static VIEWER_TYPES = new Set(['image', 'video']);

  static THEATER_ON_TITLE = 'Back to the chat (Esc)';
  static THEATER_OFF_TITLE = 'Theater: give the panel the whole stage (F)';

  static HEAD = '<div class="cm-ap-head">'
    + '<span class="cm-ap-ic">' + ChatIcons.doc + '</span>'
    + '<span class="cm-ap-title" res="headTitle"></span>'
    + '<span class="cm-ap-badge" hidden res-attr="{ hidden: !building }">building…</span>'
    + '<button class="cm-ap-btn cm-ap-mark" res-onclick="res.apMark" title="Mark an area to edit" hidden res-attr="{ hidden: !markShown }">' + ChatIcons.brush + '</button>'
    + '<button class="cm-ap-btn cm-ap-share" res-onclick="res.apShare" disabled hidden res="shareIcon" res-html '
    +   'res-attr="{ hidden: !shareShown, disabled: !shareEnabled, title: shareTitle }"></button>'
    + '<button class="cm-ap-btn cm-ap-dl" res-onclick="res.apDl" title="Download artifact" disabled res-attr="{ disabled: !downloadEnabled }">' + ChatIcons.download + '</button>'
    + '<button class="cm-ap-btn cm-ap-theater" res-onclick="res.apTheater" res-style="theater ? \'is-on\' : \'\'" '
    +   'res-attr="{ title: theater ? \'' + ArtifactPanel.THEATER_ON_TITLE + '\' : \'' + ArtifactPanel.THEATER_OFF_TITLE + '\' }">' + ChatIcons.theater + '</button>'
    + '<button class="cm-ap-btn cm-ap-pop" res-onclick="res.apPop" title="Open in a full browser tab" disabled res-attr="{ disabled: !popEnabled }">' + ChatIcons.expand + '</button>'
    + '<button class="cm-ap-btn cm-ap-close" res-onclick="res.apClose" title="Close panel">' + ChatIcons.x + '</button>'
    + '</div>';

  static MARKUP = PanelResizer.HANDLE + ArtifactPanel.HEAD
    + '<div class="cm-ap-body" data-layout="iframe" res-attr="{ \'data-layout\': layout }">'
    +   '<div class="cm-ap-monaco" data-monaco-host></div>'
    +   '<iframe class="cm-ap-frame" referrerpolicy="no-referrer" '
    +     'sandbox="allow-scripts allow-same-origin allow-popups allow-forms allow-modals"></iframe>'
    +   '<div class="cm-ap-media"></div>'
    + '</div>';

  constructor(ctx) {
    this._ctx = ctx;
    this._viewer = new MediaViewer(ctx, {
      onShow: (item, entry) => this._onViewerShow(item, entry),
      onDownload: () => ArtifactDownloader.download(this._ctx.api, this._ctx.state.panel),
    });
    this._resizer = null;
    this._view = null;
  }

  build() {
    const { els, root } = this._ctx;
    this._resizer = new PanelResizer({ panel: this._el(), stage: els.stage || this._el().parentNode, root, onResize: () => this._relayout() });
    this._view = new ResonantView({
      markup: ArtifactPanel.MARKUP,
      state: {
        headTitle: 'Artifact', building: false, markShown: false, shareShown: false, shareEnabled: false,
        downloadEnabled: false, popEnabled: false, theater: false, layout: 'iframe', ...ShareLinks.resting(),
      },
      handlers: { ...this._headHandlers(), ...this._resizer.handlers() },
    }).mount(this._el()).flush();
    PanelDocuments.installScrollbar(this._frame());
    this._viewer.mount(this._el().querySelector('.cm-ap-media'));
    this._resizer.install();
    this._trackWidth();
    document.addEventListener('keydown', (e) => this._onKey(e));
  }

  _trackWidth() {
    if (typeof ResizeObserver !== 'function') return;
    const publish = () => {
      const w = Math.round(this._el().getBoundingClientRect().width);
      if (w > 0) document.body.style.setProperty('--cm-panel-w', w + 'px');
    };
    new ResizeObserver(publish).observe(this._el());
  }

  open(a) {
    if (!a) return undefined;
    this._remember(a);
    const type = a.type || 'html';
    if (ArtifactPanel.VIEWER_TYPES.has(type)) return this._openViewer(a, type);
    if (ArtifactPanel.MEDIA[type]) return this._openMedia(a, type);
    if (type === 'code') return this._openCode(a);
    if (type === 'html') return this._openHtml(a);
    return this._openServed(a, type);
  }

  _remember(a) {
    const api = this._ctx.api;
    if (!api || !api.palette || typeof api.palette.record !== 'function' || !a.id) return;
    const conv = (this._ctx.state.conversations || []).find((c) => c.id === a.conversationId);
    try {
      api.palette.record({ kind: 'artifact', ref: a.rootId || a.id, title: a.title || 'Artifact', subtitle: (conv && conv.title) || a.conversationTitle || '' });
    } catch (_) {}
  }

  stream(p) {
    if (!p) return;
    const type = p.type || 'html';
    this._setPanel({ id: null, title: p.title || 'Artifact', type, url: null, building: true, language: p.language || null });
    this.title(p.title, type, true);
    this._setButtons(false, false);
    this.setOpen(true);
    const c = p.content || '';
    if (type === 'code') { this._streamCode(p, c); return; }
    if (type === 'html') { this._streamHtml(c); return; }
    this._streamFrame(p, type, c);
  }

  async openWorkspaceFile(relPath) {
    const { api, state } = this._ctx;
    const ce = this._ctx.codeEditor();
    if (relPath && this._ctx.codeEditorDocked()) { ce.openPath(relPath); return; }
    if (!(api.chat && api.chat.readWorkspaceFile) || !state.activeId || !relPath) return;
    const r = await this._readWorkspaceFile(relPath);
    if (!r) return;
    this._setPanel({ id: null, title: relPath, type: 'code', url: null, building: false, language: null });
    this.title(relPath, 'file', false);
    this._setButtons(false, false);
    this.setOpen(true);
    this.setLayout('monaco');
    this._editor().setReadOnly(true);
    const more = r.truncated ? '\n\n… (view truncated: file continues on disk)' : '';
    await this._editor().write((r.content || '') + more, MonacoLanguages.resolveLanguage(null, relPath));
    this._editor().revealTop();
  }

  close() {
    this._ctx.state.panel = null;
    this._viewer.reset();
    if (this._resizer) this._resizer.setTheater(false);
    this._syncTheater();
    this.setOpen(false);
    const frame = this._frame();
    if (frame) { frame.removeAttribute('srcdoc'); frame.src = 'about:blank'; }
    this.setLayout('iframe');
  }

  setOpen(on) {
    this._ctx.root.classList.toggle('cm-has-panel', on);
    document.body.classList.toggle('cm-panel-open', on);
  }

  setLayout(layout) {
    if (!this._view) return;
    if (layout !== 'media' && this._layout() === 'media') this._viewer.reset();
    this._draw({ layout });
    if (layout === 'monaco' || layout === 'split') this._editor().relayoutSoon();
  }

  toggleTheater() {
    if (this._resizer) this._resizer.toggleTheater();
    this._syncTheater();
  }

  _onKey(e) {
    if (e.defaultPrevented || !this._ctx.state.panel || !this._el().isConnected) return;
    if (document.querySelector('.cm-modal-back')) return;
    const theater = this._resizer && this._resizer.isTheater();
    if (e.key === 'Escape' && theater && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
      e.preventDefault();
      this.toggleTheater();
      return;
    }
    if (this._layout() !== 'media') return;
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && !MediaViewer._typing(e.target)) {
      e.preventDefault();
      this.toggleTheater();
      return;
    }
    this._viewer.onKey(e);
  }

  _relayout() {
    if (this._layout() === 'media') this._viewer.relayout();
    else if (this._layout() === 'monaco' || this._layout() === 'split') this._editor().relayoutSoon();
  }

  _syncTheater() {
    this._draw({ theater: !!(this._resizer && this._resizer.isTheater()) });
  }

  _layout() {
    return this._view ? this._view.state.layout : '';
  }

  _draw(values) {
    if (this._view) this._view.set(values).flush();
  }

  title(title, type, building) {
    const { state } = this._ctx;
    this._draw({
      headTitle: (title || 'Artifact') + (type ? '  ·  ' + type : ''),
      markShown: false,
      building: !!building,
      shareShown: !!state.shareAvail,
      shareEnabled: !!(state.panel && state.panel.id),
    });
    this._ctx.share.refreshStatus().then((ok) => this._draw({ shareShown: !!ok }));
  }

  clearBuilding() {
    const p = this._ctx.state.panel;
    if (!p || !p.building) return;
    p.building = false;
    this.title(p.title, p.type, false);
  }

  _headHandlers() {
    return {
      apMark: () => this._mark(),
      apShare: () => this._share(),
      apDl: () => ArtifactDownloader.download(this._ctx.api, this._ctx.state.panel),
      apPop: () => this._popOut(),
      apTheater: () => this.toggleTheater(),
      apClose: () => this.close(),
    };
  }

  _mark() {
    const p = this._ctx.state.panel;
    if (p && p.id && p.type === 'image' && p.b64) this._ctx.regions.markArtifact({ id: p.id, title: p.title });
  }

  _setMark(on) {
    this._draw({ markShown: !!on });
  }

  async _share() {
    const p = this._ctx.state.panel;
    if (!p || !p.id) return;
    const url = await this._ctx.share.copyLink('artifact', p.id, p.title);
    ShareLinks.flash(this._view.state, url);
  }

  _popOut() {
    const p = this._ctx.state.panel;
    if (p && p.id) { try { this._ctx.api.artifact.open(p.id); } catch (_) {} }
  }

  _openViewer(a, type) {
    this._setPanel({ id: a.id, title: a.title || (type === 'video' ? 'Video' : 'Image'), type, url: a.url || null, building: true, b64: null, mime: null });
    this.title(this._ctx.state.panel.title, type, true);
    this._setButtons(!!a.url, false);
    this.setLayout('media');
    const frame = this._frame();
    if (frame) { frame.removeAttribute('srcdoc'); frame.src = 'about:blank'; }
    this.setOpen(true);
    this._syncTheater();
    const shown = this._viewer.open(a);
    if (!MediaViewer._typing(document.activeElement)) this._viewer.focus();
    return shown;
  }

  _onViewerShow(item, entry) {
    const a = item.artifact;
    const type = a.type || 'image';
    this._setPanel({
      id: a.id, title: a.title || (type === 'video' ? 'Video' : 'Image'), type, url: a.url || null,
      building: !entry, b64: entry ? entry.b64 : null, mime: entry ? entry.mime : null,
    });
    this.title(this._ctx.state.panel.title, type, !entry);
    this._setButtons(!!a.url, !!entry);
    this._setMark(!!entry && type === 'image');
  }

  async _openMedia(a, type) {
    const spec = ArtifactPanel.MEDIA[type];
    this._setPanel({ id: a.id, title: a.title || spec.title, type, url: a.url || null, building: true, b64: null, mime: null });
    this.title(this._ctx.state.panel.title, type, true);
    this._setButtons(!!a.url, false);
    const frame = this._frame();
    frame.removeAttribute('src');
    frame.srcdoc = spec.doc(null, null, true);
    this.setOpen(true);
    const entry = await this._ctx.mediaCache.load(a.id);
    if (!this._isShowing(a.id)) return;
    if (!entry) { frame.srcdoc = spec.doc(null, null, false, spec.fail); return; }
    Object.assign(this._ctx.state.panel, { b64: entry.b64, mime: entry.mime, building: false });
    this.title(this._ctx.state.panel.title, type, false);
    this._setButtons(!!a.url, true);
    this._setMark(type === 'image');
    frame.srcdoc = spec.doc(entry.b64, entry.mime, false);
  }

  async _openCode(a) {
    this._setPanel({ id: a.id, title: a.title || 'Code', type: 'code', url: a.url || null, building: true, language: a.language || null });
    this.title(this._ctx.state.panel.title, 'code', true);
    this._setButtons(!!a.url, true);
    this.setLayout('monaco');
    this._editor().setReadOnly(true);
    this.setOpen(true);
    const art = await this._fetchArtifact(a.id);
    const content = art ? art.content || '' : '';
    const language = (art && art.language) || a.language || 'plaintext';
    if (!this._isShowing(a.id)) return;
    const panel = this._ctx.state.panel;
    panel.building = false;
    panel.language = language;
    this.title(panel.title, 'code', false);
    this._editor().write(content, MonacoLanguages.resolveLanguage(language, panel.title));
  }

  async _openHtml(a) {
    this._setPanel({ id: a.id, title: a.title || 'HTML', type: 'html', url: a.url || null, building: true });
    this.title(this._ctx.state.panel.title, 'html', true);
    this._setButtons(!!a.url, true);
    this.setLayout('split');
    this.setOpen(true);
    const frame = this._frame();
    frame.removeAttribute('srcdoc');
    if (a.url) this._loadServed(frame, a.url);
    else frame.srcdoc = PanelDocuments.building('html', '');
    const art = await this._fetchArtifact(a.id);
    if (!this._isShowing(a.id)) return;
    this._ctx.state.panel.building = false;
    this.title(this._ctx.state.panel.title, 'html', false);
    this._editor().write(art ? art.content || '' : '', 'html');
    this._editor().setReadOnly(false);
  }

  _openServed(a, type) {
    if (!a.url) return;
    this._setPanel({ id: a.id, title: a.title || 'Artifact', type, url: a.url, building: false });
    this.title(this._ctx.state.panel.title, type, false);
    this._setButtons(true, true);
    this.setLayout('iframe');
    const frame = this._frame();
    frame.removeAttribute('srcdoc');
    this._loadServed(frame, a.url);
    this.setOpen(true);
  }

  _streamCode(p, c) {
    this.setLayout('monaco');
    this._editor().setReadOnly(true);
    this._editor().write(c || '', MonacoLanguages.resolveLanguage(p.language, p.title));
  }

  _streamHtml(c) {
    this.setLayout('split');
    this._editor().setReadOnly(true);
    this._editor().write(c || '', 'html');
    const frame = this._frame();
    frame.removeAttribute('src');
    frame.srcdoc = c || PanelDocuments.building('html', '');
  }

  _streamFrame(p, type, c) {
    this.setLayout('iframe');
    const frame = this._frame();
    frame.removeAttribute('src');
    if (p.phase === 'open' && !c) frame.srcdoc = PanelDocuments.building(type, '');
    else if (type === 'svg') frame.srcdoc = PanelDocuments.svg(c);
    else frame.srcdoc = PanelDocuments.building(type, c);
  }

  async _readWorkspaceFile(relPath) {
    const { api, state } = this._ctx;
    let r = null;
    try { r = await api.chat.readWorkspaceFile({ conversationId: state.activeId, path: relPath }); } catch (_) {}
    if (r && r.success) return r;
    console.warn('[chat] view file failed:', (r && r.error) || 'no response');
    return null;
  }

  async _fetchArtifact(id) {
    try {
      const r = await this._ctx.api.artifact.get(id);
      return (r && r.success && r.artifact) || null;
    } catch (_) {
      return null;
    }
  }

  _loadServed(frame, url) {
    frame.src = 'about:blank';
    frame.src = url + (url.indexOf('?') === -1 ? '?t=' : '&t=') + Date.now();
  }

  _setPanel(panel) {
    this._ctx.state.panel = panel;
  }

  _isShowing(id) {
    const p = this._ctx.state.panel;
    return !!p && p.id === id;
  }

  _setButtons(popEnabled, downloadEnabled) {
    this._draw({ popEnabled: !!popEnabled, downloadEnabled: !!downloadEnabled });
  }

  _el() {
    return this._ctx.els.panel;
  }

  _frame() {
    return this._el() && this._el().querySelector('.cm-ap-frame');
  }

  _editor() {
    return this._ctx.panelEditor;
  }
}
