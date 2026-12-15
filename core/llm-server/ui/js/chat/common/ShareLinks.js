import Clipboard from '../../dom/Clipboard.js';
import ChatIcons from '../ChatIcons.js';

export default class ShareLinks {
  static CACHE_MS = 4000;

  static FLASH_MS = 1400;

  static TITLE = 'Copy share link';

  static COPIED_TITLE = 'Link copied';

  static FAILED_TITLE = 'Share failed: is the web backend running?';


  constructor(ctx) {
    this._ctx = ctx;
    this._checkedAt = 0;
  }

  refreshStatus(force) {
    const { api, state } = this._ctx;
    if (!api || !api.share) { state.shareAvail = false; return Promise.resolve(false); }
    const now = Date.now();
    if (!force && now - this._checkedAt < ShareLinks.CACHE_MS) return Promise.resolve(state.shareAvail);
    this._checkedAt = now;
    return api.share.status().then((r) => {
      state.shareAvail = !!(r && r.available);
      if (this._ctx.root) this._ctx.root.classList.toggle('cm-share-on', state.shareAvail);
      return state.shareAvail;
    }).catch(() => { state.shareAvail = false; return false; });
  }

  async copyLink(kind, targetId, title) {
    const api = this._ctx.api;
    if (!api || !api.share) return null;
    try {
      const r = await api.share.create(kind, targetId, title);
      if (r && r.success && r.url) return (await Clipboard.copyText(r.url)) ? r.url : null;
    } catch (_) {}
    return null;
  }

  static resting() {
    return { shareIcon: ChatIcons.link, shareTitle: ShareLinks.TITLE };
  }

  static flash(state, url) {
    state.shareIcon = url ? ChatIcons.check : ChatIcons.x;
    state.shareTitle = url ? ShareLinks.COPIED_TITLE : ShareLinks.FAILED_TITLE;
    setTimeout(() => Object.assign(state, ShareLinks.resting()), ShareLinks.FLASH_MS);
  }
}
