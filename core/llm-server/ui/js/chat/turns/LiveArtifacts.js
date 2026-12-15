import ChatIcons from '../ChatIcons.js';
import ShareLinks from '../common/ShareLinks.js';
import TurnView from './TurnView.js';
import ResonantView from '../../resonant/ResonantView.js';
import ArtifactDataStore from '../../artifacts/ArtifactDataStore.js';
import LiveModuleMounter from '../../live/LiveModuleMounter.js';
import LiveModuleSource from '../../live/LiveModuleSource.js';
import LumaBridge from '../../live/LumaBridge.js';

export default class LiveArtifacts {
  static MARKUP = '<div class="cm-live-head"><span class="cm-live-dot"></span><span class="cm-live-title" res="title"></span>'
    + '<button class="cm-live-pin" res-display="pinShown" res="pinIcon" res-html res-attr="{ title: pinTitle }" res-onclick="res.pin"></button>'
    + '<button class="cm-live-share" res-display="shareShown" res="shareIcon" res-html res-attr="{ title: shareTitle }" res-onclick="res.share"></button>'
    + '</div><div class="cm-live-root"></div>';

  static FLASH_MS = 1400;

  constructor(ctx) {
    this._ctx = ctx;
    this._mounts = new Map();
  }

  element(af) {
    const existing = this._mounts.get(af.id);
    if (existing && existing.el) return existing.el;
    const wrap = TurnView.element('<div class="cm-live-artifact"></div>');
    this._head(af).mount(wrap).flush();
    this._mounts.set(af.id, { el: wrap });
    requestAnimationFrame(() => this._mount(wrap.querySelector('.cm-live-root'), af));
    return wrap;
  }

  dispose() {
    for (const m of this._mounts.values()) {
      if (m && m.store && typeof m.store.dispose === 'function') {
        try { m.store.dispose(); } catch (_) {}
      }
    }
    this._mounts.clear();
  }

  _head(af) {
    const api = this._ctx.api;
    const rootId = af.rootId || af.root_id || af.id;
    this._ctx.share.refreshStatus();
    const view = new ResonantView({
      markup: LiveArtifacts.MARKUP,
      state: {
        title: af.title || 'Live module',
        pinShown: !!(api && api.pinToDashboard && rootId), pinIcon: ChatIcons.grid, pinTitle: 'Pin to dashboard',
        shareShown: !!(api && api.share && af.id), ...ShareLinks.resting(),
      },
      handlers: {
        pin: () => this._pin(view, rootId),
        share: () => this._share(view, af),
      },
    });
    return view;
  }

  async _pin(view, rootId) {
    let r = null;
    try { r = await this._ctx.api.pinToDashboard(rootId); } catch (_) {}
    const ok = !!(r && r.success);
    LiveArtifacts._flashPin(view, ok ? ChatIcons.check : ChatIcons.x,
      ok ? (r.added ? 'Pinned to dashboard' : 'Already on the dashboard') : ((r && r.error) || 'Could not pin'));
  }

  async _share(view, af) {
    const url = await this._ctx.share.copyLink('artifact', af.id, af.title);
    ShareLinks.flash(view.state, url);
  }

  static _flashPin(view, icon, title) {
    view.set({ pinIcon: icon, pinTitle: title });
    setTimeout(() => { view.set({ pinIcon: ChatIcons.grid, pinTitle: 'Pin to dashboard' }); }, LiveArtifacts.FLASH_MS);
  }

  async _mount(root, af) {
    const js = af.js != null ? String(af.js) : '';
    const store = LiveModuleSource.declaresOwnStore(js) ? null : this._storeFor(af);
    const entry = this._mounts.get(af.id);
    if (entry) entry.store = store;
    const api = this._ctx.api;
    const luma = LumaBridge.create(api && api.liveApi);
    await LiveModuleMounter.mount(root, { html: af.html, js, libs: af.libs, store, luma });
  }

  _storeFor(af) {
    const api = this._ctx.api;
    if (!api || !api.artifactData) return null;
    const rootId = af.rootId || af.root_id || af.id;
    if (!rootId) return null;
    try {
      return ArtifactDataStore.create({ rootId, transport: { kind: 'ipc', api: api.artifactData } });
    } catch (_) {
      return null;
    }
  }
}
