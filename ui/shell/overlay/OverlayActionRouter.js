export default class OverlayActionRouter {
  static RIGHT_BUTTON = 2;

  constructor(deps) {
    this._d = deps;
  }

  install() {
    if (!window.chromeOverlayAPI) return;
    window.chromeOverlayAPI.onAction((p) => this.handleAction(p));
    window.chromeOverlayAPI.onHover((p) => this.handleHover(p));
  }

  handleAction(payload) {
    if (!payload) return;
    const d = this._d;
    d.host.cancelBlurHide();
    if (payload.layer === 'perm') { d.prompts.handleAction(payload); return; }
    if (payload.layer === 'vault') { if (d.vaultPrompt) d.vaultPrompt.handleAction(payload); return; }
    if (payload.layer === 'setup') { if (d.siteSetup) d.siteSetup.handleAction(payload); return; }
    if (payload.layer === 'auth') { if (d.httpAuth) d.httpAuth.handleAction(payload); return; }
    if (payload.layer === 'notif') { this._dockAction(payload); return; }
    this._popupAction(payload);
  }

  handleHover(payload) {
    const d = this._d;
    if (payload && payload.id && payload.id !== 'popup') return;
    if (!payload || payload.index == null) return;
    if (d.host.mode === 'suggestions') d.autocomplete.setActive(payload.index);
    else if (d.host.isMenuOpen()) d.popupMenu.setActive(payload.index);
  }

  _dockAction(payload) {
    const log = this._d.log;
    if (payload.action === 'notif-minimise') log.hide();
    else if (payload.action === 'notif-clear') log.clear();
    else if (payload.action === 'notif-run') log.runAction(payload.id);
  }

  _popupAction(payload) {
    const d = this._d;
    const mode = d.host.mode;
    if (mode === 'suggestions' && payload.action === 'commit') {
      d.autocomplete.commit(payload.index);
    } else if (mode === 'folder' && payload.action === 'open') {
      d.folderMenu.pick(payload.index, d.host);
    } else if (mode === 'context' || mode === 'settings-menu') {
      if (d.zoomBadge && d.zoomBadge.menuOpen) { d.zoomBadge.handleAction(payload); return; }
      if (d.downloads.menuOpen) { d.downloads.handleAction(payload); return; }
      d.popupMenu.runAction(payload.action, payload.button === OverlayActionRouter.RIGHT_BUTTON);
    }
  }
}
