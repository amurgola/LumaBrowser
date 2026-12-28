import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import Dialogs from '../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import SavedBadge from '../../ui-kit/ui/SavedBadge.js';
import ShareText from './ShareText.js';
import UiParts from '../../../core/llm-server/ui/js/templates/UiParts.js';

export default class TabShareSettingsPage {
  static COPIED_MS = 1500;

  static DEFAULT_TURN_PORT = 3478;

  static SHARE = '<div class="luma-card ext-ts-row" res-attr="{ \'data-id\': id }">'
    + '<div>'
    + '<div class="ext-ts-row-title" res-prop="title"></div>'
    + '<div class="ext-ts-row-url" res-prop="pageUrl" res-attr="{ title: pageUrl }"></div>'
    + '</div>'
    + '<div class="ext-ts-meta"><span class="luma-dot" res-style="dot"></span><span res-prop="metaText"></span></div>'
    + '<div class="ext-ts-row-actions">'
    + '<select class="luma-field-select" data-act="mode" aria-label="Link type" res-attr="{ \'data-id\': id, value: mode }" res-onchange="res.setShareMode">'
    + `<option value="view">${ShareText.mode('view')}</option><option value="interact">${ShareText.mode('interact')}</option>`
    + '</select>'
    + UiParts.button({
      labelProp: 'copyLabel', on: 'copyShareLink', small: true, data: { act: 'copy' },
      attrs: '\'data-id\': id, disabled: !url',
    })
    + UiParts.button({
      label: 'Open tab', on: 'showShareTab', small: true, data: { act: 'show' },
      attrs: '\'data-id\': id, disabled: !live',
    })
    + UiParts.button({
      label: 'Stop', on: 'stopShare', tone: 'danger', small: true, data: { act: 'stop' },
      attrs: '\'data-id\': id',
    })
    + '</div>'
    + '</div>';

  static EMPTY = '<div class="luma-empty">No tabs are shared. Right-click a tab and choose Share tab to start.</div>';

  constructor(owner, root) {
    this._owner = owner;
    this._root = root;
    this._copiedIds = new Set();
    this._view = root ? this._mountView(root) : null;
  }

  render() {
    if (!this._view) return;
    const status = this._owner.status;
    this._view.set({
      availabilityText: TabShareSettingsPage._availability(status),
      hasShares: (status.shares || []).length > 0,
      shares: (status.shares || []).map((share) => this._row(share)),
      ...this._streamingState(status),
    }).flush();
  }

  _mountView(root) {
    return new ResonantView({
      templates: { tsShare: TabShareSettingsPage.SHARE, tsNoShares: TabShareSettingsPage.EMPTY },
      state: {
        availabilityText: '', hasShares: false, shares: [], rtcEnabled: false, turnEnabled: false, turnOff: true,
        livePageEnabled: false,
        turnPort: '', turnHost: '', rtcStatusText: '', turnStatusText: '',
      },
      handlers: this._handlers(),
    }).mount(root.querySelector('#ext-ts-settings') || root).flush();
  }

  _handlers() {
    return {
      stopAll: () => this._stopAll(),
      setShareMode: (share, event) => this._setMode(share.id, event.target),
      copyShareLink: (share) => this._copyLink(share.id),
      showShareTab: (share) => this._showTab(share.id),
      stopShare: (share) => this._owner.stop(share.id),
      saveRtc: (_, event) => this._save({ rtcEnabled: !!event.target.checked }, event.target),
      saveTurn: (_, event) => this._save({ turnEnabled: !!event.target.checked }, event.target),
      saveLivePage: (_, event) => this._save({ livePageEnabled: !!event.target.checked }, event.target),
      saveTurnPort: (_, event) => this._save({ turnPort: Number(event.target.value) || TabShareSettingsPage.DEFAULT_TURN_PORT }, event.target),
      saveTurnHost: (_, event) => this._save({ turnHost: event.target.value }, event.target),
    };
  }

  static _availability(status) {
    return status.available
      ? 'Network Sharing and the web backend are on. New links work right away.'
      : (status.reason || 'Enable Network Sharing and its web backend in Settings to share tabs.');
  }

  _row(share) {
    return {
      key: String(share.id),
      id: share.id,
      title: String(share.title || share.pageUrl || 'Tab'),
      pageUrl: String(share.pageUrl || ''),
      dot: ShareText.dot(share),
      metaText: share.live ? ShareText.watching(share) : 'Tab not running (link resumes when it is restored)',
      mode: share.mode === 'interact' ? 'interact' : 'view',
      url: share.url || '',
      live: !!share.live,
      copyLabel: this._copiedIds.has(share.id) ? 'Copied' : 'Copy link',
    };
  }

  _streamingState(status) {
    const settings = status.settings || {};
    const fields = {
      rtcEnabled: !!settings.rtcEnabled,
      turnEnabled: !!settings.turnEnabled,
      livePageEnabled: !!settings.livePageEnabled,
      turnPort: settings.turnPort == null ? '' : String(settings.turnPort),
      turnHost: settings.turnHost == null ? '' : String(settings.turnHost),
    };
    for (const name of Object.keys(fields)) if (this._isFocused(name)) delete fields[name];
    return {
      ...fields,
      turnOff: !settings.turnEnabled,
      rtcStatusText: TabShareSettingsPage._rtcStatus(settings, status.rtc || {}),
      turnStatusText: TabShareSettingsPage._turnStatus(settings, (status.rtc || {}).turn || {}),
    };
  }

  static _rtcStatus(settings, rtc) {
    if (!settings.rtcEnabled) return 'Off. Guests use the frame-by-frame picture.';
    if (rtc.error) return `Not working on this computer (${rtc.error}). Guests fall back to the frame-by-frame picture.`;
    return 'On. Guests who can reach this computer directly get video.';
  }

  static _turnStatus(settings, turn) {
    if (!settings.turnEnabled) return 'Off.';
    if (!turn.supported) return 'The relay package is not available in this build.';
    if (turn.running) return `Running on UDP port ${turn.port}. Guests are told to use ${turn.host}:${turn.port}.`;
    return `Not running${turn.error ? `: ${turn.error}` : '.'}`;
  }

  _isFocused(name) {
    const field = this._root.querySelector(`#ext-ts-${name}`);
    return !!field && document.activeElement === field;
  }

  async _stopAll() {
    if (!(await Dialogs.confirm('Stop sharing every tab? Everyone watching is disconnected.'))) return;
    try { await this._owner.invoke('stopAll'); } catch (_) {}
    await this._owner.refresh();
  }

  async _setMode(shareId, select) {
    try { await this._owner.invoke('setMode', shareId, select.value); } catch (_) {}
    SavedBadge.flash(select);
    await this._owner.refresh();
  }

  async _copyLink(shareId) {
    const share = (this._owner.status.shares || []).find((s) => s.id === shareId);
    if (!share || !share.url) return;
    try { await navigator.clipboard.writeText(share.url); } catch (_) {}
    this._copiedIds.add(shareId);
    this.render();
    setTimeout(() => { this._copiedIds.delete(shareId); this.render(); }, TabShareSettingsPage.COPIED_MS);
  }

  _showTab(shareId) {
    const share = (this._owner.status.shares || []).find((s) => s.id === shareId);
    if (share && share.live && window.tabAPI) {
      try { window.tabAPI.show(share.tabId); } catch (_) {}
    }
  }

  async _save(change, field) {
    let result = null;
    try { result = await this._owner.invoke('updateSettings', change); } catch (_) {}
    const row = field.type === 'checkbox' ? field.closest('.luma-check') : null;
    const anchor = row ? (row.querySelector(':scope > span:last-child') || row) : field;
    if (result && result.success) SavedBadge.flash(anchor);
    if (result && !result.success) await Dialogs.alert(result.error || 'Could not save.');
    await this._owner.refresh();
  }
}
