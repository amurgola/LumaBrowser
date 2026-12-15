import ChatIcons from '../ChatIcons.js';
import ChatModals from '../common/ChatModals.js';
import RunTimeText from '../common/RunTimeText.js';
import ByteFormatter from '../../format/ByteFormatter.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class ArtifactsSidebar {
  static MARKUP = '<div class="cm-art-scope-head" res-display="artHead">'
    + '<div class="cm-art-scope-eyebrow" res="artEyebrow"></div>'
    + '<div class="cm-art-scope-title" res="artTitle" res-attr="{ title: artTitleAttr || null }"></div>'
    + '<div class="cm-art-scope-count" res="artCount"></div></div>'
    + '<div style="display:contents" res="artRows" res-use="artRow" res-container></div>'
    + '<div class="cm-empty" res="artEmpty" res-display="artEmpty"></div>';

  static ROW = '<div style="display:contents">'
    + '<div class="cm-conv cm-art-row" res-onclick="res.openArtifact">'
    + '<span class="cm-art-text"><span class="cm-art-line">'
    + '<span class="cm-conv-title" res-prop="title"></span>'
    + '<span class="cm-art-kind" res-prop="type"></span>'
    + '<button type="button" class="cm-art-vbadge" data-art-hist title="Show version history" res-prop="badge" '
    + 'res-display="item.badge" res-style="item.historyOpen ? \'open\' : \'\'" res-onclick="res.toggleHistory"></button></span>'
    + '<span class="cm-art-sub" res-display="item.global">'
    + '<button type="button" class="cm-art-conv-link" title="Open this conversation" res-prop="convTitle" '
    + 'res-display="item.convId" res-attr="{ \'data-art-conv\': item.convId || null }" res-onclick="res.openConversation"></button>'
    + '<span class="cm-art-noconv" res-display="!item.convId">Not in a conversation</span>'
    + '<span class="cm-art-size" res-prop="size" res-display="item.size"></span></span></span>'
    + '<button type="button" class="cm-conv-menu cm-conv-trash" data-art-del res-attr="{ title: item.deleteTitle }" res-onclick="res.deleteArtifact">'
    + ChatIcons.trash + '</button></div>'
    + '<div class="cm-art-versions" res-attr="{ hidden: item.historyOpen ? null : true }" '
    + 'res-prop="versions" res-use="artVersion" res-use-by="kind"></div>'
    + '</div>';

  static VERSIONS = {
    artVersion: '<div class="cm-art-ver" res-attr="{ \'data-ver-id\': item.id }" res-onclick="res.openVersion">'
      + '<span class="cm-art-ver-n" res-prop="n"></span><span class="cm-art-ver-t" res-prop="when"></span></div>',
    'artVersion:msg': '<div class="cm-art-ver cm-art-ver-msg" res-prop="text"></div>',
  };

  constructor(ctx) {
    this._ctx = ctx;
    this._rows = [];
    this._view = null;
  }

  applyMode() {
    const { els, state } = this._ctx;
    const arts = state.sideMode === 'artifacts' || state.sideMode === 'all-artifacts';
    if (els.chatsList) els.chatsList.style.display = arts ? 'none' : '';
    if (els.artsList) els.artsList.style.display = arts ? '' : 'none';
  }

  async toggleScoped() {
    const { state } = this._ctx;
    if (!state.activeId) return;
    if (state.sideMode === 'artifacts') { this.returnToChats(); return; }
    await this._enter('artifacts', () => this.renderScoped());
  }

  async toggleAll() {
    if (this._ctx.state.sideMode === 'all-artifacts') { this.returnToChats(); return; }
    await this._enter('all-artifacts', () => this.renderAll());
  }

  returnToChats() {
    this._ctx.state.sideMode = 'chats';
    this.applyButtons();
    this._ctx.convList.render(this._ctx.state.conversations);
  }

  applyButtons() {
    const { state } = this._ctx;
    this._ctx.main.markArtifactsOpen(state.sideMode === 'artifacts');
    this._ctx.sidebar.markAllArtifactsOpen(state.sideMode === 'all-artifacts');
  }

  repaintIfShowing() {
    const mode = this._ctx.state.sideMode;
    if (mode === 'artifacts') this.renderScoped();
    else if (mode === 'all-artifacts') this.renderAll();
  }

  async refreshTopbarCount() {
    const { state, api, main } = this._ctx;
    if (!state.activeId) { main.showArtifactsCount(0); return; }
    const count = (await this._fetch(() => api.conv.artifacts(state.activeId))).length;
    main.showArtifactsCount(count);
    if (count === 0 && state.sideMode === 'artifacts') this.returnToChats();
  }

  async renderScoped() {
    const { els, state, api } = this._ctx;
    this.applyMode();
    if (!state.activeId) {
      this._rows = [];
      this._draw(els, { artHead: false, artRows: [], artEmpty: 'Open a conversation to manage its artifacts.' });
      return;
    }
    const conv = state.conversations.find((c) => c.id === state.activeId);
    const convTitle = (conv && conv.title) || 'this conversation';
    this._rows = await this._fetch(() => api.conv.artifacts(state.activeId));
    this._draw(els, {
      ...ArtifactsSidebar._head('Artifacts in', convTitle, this._rows.length, '', true),
      artRows: this._rows.map((a) => ArtifactsSidebar._row(a, false)),
      artEmpty: this._rows.length ? '' : 'No artifacts have been created in this conversation yet.',
    });
  }

  async renderAll() {
    const { els, api } = this._ctx;
    this.applyMode();
    this._rows = await this._fetch(() => api.artifact.listAll());
    const totalBytes = this._rows.reduce((s, a) => s + (a.bytes || 0), 0);
    const extra = totalBytes ? ' · ' + ArtifactsSidebar.bytes(totalBytes) : '';
    this._draw(els, {
      ...ArtifactsSidebar._head('All artifacts', 'Everything saved on this device', this._rows.length, extra, false),
      artRows: this._rows.map((a) => ArtifactsSidebar._row(a, true)),
      artEmpty: this._rows.length ? '' : 'No artifacts saved yet.',
    });
  }

  static bytes(n) {
    return ByteFormatter.bytes(n, { zero: '0 B' });
  }

  _draw(els, values) {
    if (!this._view) {
      this._view = new ResonantView({
        markup: ArtifactsSidebar.MARKUP,
        templates: { artRow: ArtifactsSidebar.ROW, ...ArtifactsSidebar.VERSIONS },
        handlers: this._handlers(),
        state: { artHead: false, artEyebrow: '', artTitle: '', artTitleAttr: '', artCount: '', artRows: [], artEmpty: '' },
      }).mount(els.artsList);
    }
    this._view.set({ ...values, artRows: this._keepHistory(values.artRows) }).flush();
  }

  _handlers() {
    return {
      openArtifact: (row) => this._openArtifact(row),
      openConversation: (row, event) => {
        event.stopPropagation();
        this.returnToChats();
        this._ctx.conversation.open(row.convId);
      },
      toggleHistory: (row, event) => {
        event.stopPropagation();
        return this._toggleHistory(row);
      },
      deleteArtifact: (row, event) => {
        event.stopPropagation();
        const artifact = this._record(row);
        if (artifact) this._confirmDelete(artifact);
      },
      openVersion: (version) => this._openVersion(version),
    };
  }

  _openArtifact(row) {
    const artifact = this._record(row);
    if (artifact) this._ctx.panel.open(artifact);
  }

  _record(row) {
    return this._rows.find((artifact) => String(artifact.id) === row.id) || null;
  }

  _keepHistory(rows) {
    const before = new Map(this._view.state.artRows.map((row) => [row.key, row]));
    return rows.map((row) => {
      const old = before.get(row.key);
      return old && old.loaded ? { ...row, historyOpen: old.historyOpen, loaded: true, versions: old.versions } : row;
    });
  }

  static _head(eyebrow, title, count, extra, titleAttr) {
    return {
      artHead: true, artEyebrow: eyebrow, artTitle: title, artTitleAttr: titleAttr ? title : '',
      artCount: count + ' item' + (count === 1 ? '' : 's') + extra,
    };
  }

  static _row(a, global) {
    const versionCount = a.versionCount || 1;
    const linked = global && a.conversationId && !a.orphaned;
    return {
      key: String(a.id), id: String(a.id), rootId: String(a.rootId || a.id), title: a.title || 'Artifact', type: a.type || '',
      badge: versionCount > 1 ? 'v' + versionCount + ' ▾' : '', historyOpen: false, loaded: false, global: !!global,
      convId: linked ? String(a.conversationId) : '', convTitle: linked ? (a.conversationTitle || 'Conversation') : '',
      size: global && a.bytes ? ArtifactsSidebar.bytes(a.bytes) : '',
      deleteTitle: versionCount > 1 ? 'Delete artifact (all ' + versionCount + ' versions)' : 'Delete artifact',
      versions: [],
    };
  }

  async _enter(mode, render) {
    this._ctx.sidebar.expand();
    this._ctx.state.sideMode = mode;
    this.applyButtons();
    await render();
  }

  async _fetch(call) {
    try {
      const r = await call();
      return (r && r.success && Array.isArray(r.artifacts)) ? r.artifacts : [];
    } catch (_) {
      return [];
    }
  }

  async _toggleHistory(item) {
    if (item.historyOpen) { item.historyOpen = false; return; }
    if (!item.loaded) await this._loadVersions(item);
    item.historyOpen = true;
    this._view.flush();
  }

  async _loadVersions(item) {
    item.versions = [{ key: 'msg', kind: 'msg', text: 'Loading…' }];
    let vers = [];
    try {
      const r = await this._ctx.api.artifact.versions(item.rootId);
      vers = (r && r.success && r.versions) || [];
    } catch (_) {}
    item.versions = ArtifactsSidebar.versions(vers);
    item.loaded = true;
  }

  static versions(vers) {
    if (!vers.length) return [{ key: 'msg', kind: 'msg', text: 'No history.' }];
    return vers.slice().reverse().map((v) => ({
      key: String(v.id), kind: 'version', id: String(v.id), type: String(v.type || ''), url: String(v.url || ''),
      language: String(v.language || ''), title: String(v.title || ''), n: 'v' + v.version, when: RunTimeText.when(v.createdAt),
    }));
  }

  _openVersion(version) {
    this._ctx.panel.open({
      id: version.id,
      type: version.type || 'html',
      url: version.url || null,
      title: version.title || 'Artifact',
      language: version.language || null,
    });
  }

  async _confirmDelete(a) {
    const vc = a.versionCount || 1;
    const name = a.title || 'Artifact';
    const message = vc > 1
      ? 'Delete artifact "' + name + '" and all ' + vc + ' versions? This cannot be undone.'
      : 'Delete artifact "' + name + '"? This cannot be undone.';
    const ok = await ChatModals.confirm(this._ctx.root, message, { danger: true, confirmLabel: 'Delete' });
    if (!ok) return;
    try { await this._ctx.api.artifact.deleteRoot(a.rootId || a.id); } catch (_) {}
    const panel = this._ctx.state.panel;
    if (panel && panel.id === a.id) this._ctx.panel.close();
    if (this._ctx.state.sideMode === 'all-artifacts') await this.renderAll();
    else await this.renderScoped();
    this.refreshTopbarCount();
  }
}
