import ArtifactDataStore from '../../../llm-server/ui/js/artifacts/ArtifactDataStore.js';
import LiveModuleMounter from '../../../llm-server/ui/js/live/LiveModuleMounter.js';
import LiveModuleSource from '../../../llm-server/ui/js/live/LiveModuleSource.js';
import LumaBridge from '../../../llm-server/ui/js/live/LumaBridge.js';
import ExtensionWidgetMount from './ExtensionWidgetMount.js';

export default class WidgetMounts {
  constructor({ api, catalog, cards, refreshDock, tabs = null }) {
    this._tabs = tabs;
    this._api = api;
    this._catalog = catalog;
    this._cards = cards;
    this._refreshDock = refreshDock;
    this._mounted = new Map();
  }

  async mount(rootId, card) {
    const root = card.liveRoot();
    if (!root) return;
    if (this._catalog.isExtension(rootId)) {
      await this._mountExtension(rootId, root);
      return;
    }
    const meta = await this._fetchArtifact(rootId);
    if (!meta || meta.type !== 'live') {
      card.showTombstone();
      return;
    }
    card.setTitle(meta.title);
    await this._mountSpec(rootId, root, meta);
  }

  dispose(rootId) {
    const m = this._mounted.get(rootId);
    if (m && m.store && typeof m.store.dispose === 'function') {
      try { m.store.dispose(); } catch (_) {}
    }
    if (m && typeof m.dispose === 'function') {
      try { m.dispose(); } catch (_) {}
    }
    this._mounted.delete(rootId);
  }

  isMounted(rootId) {
    return this._mounted.has(rootId);
  }

  async remount(rootId, card) {
    this.dispose(rootId);
    await this._refreshDock();
    card.resetRoot();
    await this.mount(rootId, card);
  }

  async remountStale() {
    await this._refreshDock();
    for (const [rootId, m] of [...this._mounted]) {
      if (m.kind === 'extension') continue;
      const meta = this._catalog.get(rootId);
      if (!meta || !meta.latestId || !m.latestId || meta.latestId === m.latestId) continue;
      const card = this._cards.find(rootId);
      if (!card) continue;
      this.dispose(rootId);
      card.resetRoot();
      await this.mount(rootId, card);
    }
  }

  async _mountExtension(rootId, root) {
    const meta = this._catalog.get(rootId);
    this.dispose(rootId);
    const handle = await ExtensionWidgetMount.mount(root, meta, this._api, this._tabs ? this._tabs.hostFor(meta.extensionId) : null);
    this._mounted.set(rootId, { kind: 'extension', dispose: handle.dispose });
  }

  async _fetchArtifact(rootId) {
    const dockMeta = this._catalog.get(rootId);
    const fetchId = (dockMeta && dockMeta.latestId) || rootId;
    const meta = await this._getArtifact(fetchId);
    if (meta || fetchId === rootId) return meta;
    return this._getArtifact(rootId);
  }

  async _getArtifact(id) {
    try {
      const r = await this._api.artifact.get(id);
      if (r && r.success) return r.artifact;
    } catch (_) {}
    return null;
  }

  async _mountSpec(rootId, root, meta) {
    const spec = WidgetMounts._parseSpec(meta.content);
    const js = spec.js != null ? String(spec.js) : '';
    const store = this._createStore(rootId, js);
    this.dispose(rootId);
    this._mounted.set(rootId, { kind: 'live', store, latestId: meta.id });
    const luma = LumaBridge.create(this._api.liveApi);
    await LiveModuleMounter.mount(root, { html: spec.html, js, libs: spec.libs, store, luma });
  }

  _createStore(rootId, js) {
    if (LiveModuleSource.declaresOwnStore(js)) return null;
    try {
      return ArtifactDataStore.create({ rootId, transport: { kind: 'ipc', api: this._api.artifactData } });
    } catch (_) {
      return null;
    }
  }

  static _parseSpec(content) {
    try {
      const spec = JSON.parse(content || '{}');
      return spec && typeof spec === 'object' ? spec : {};
    } catch (_) {
      return {};
    }
  }
}
