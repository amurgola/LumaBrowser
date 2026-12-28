import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import PanelText from './PanelText.js';

export default class AddressBarBadge {
  static MARKUP = '<button type="button" class="icon-btn url-bar-badge" id="ext-sext-badge" hidden aria-haspopup="true" '
    + 'res-attr="{ hidden: !running, title: title, \'aria-label\': title, \'data-tone\': tone }" res-onclick="res.open">'
    + '<svg class="icon" aria-hidden="true"><use href="#i-code"></use></svg></button>';

  constructor(host, onOpen) {
    this._view = new ResonantView({
      markup: AddressBarBadge.MARKUP,
      state: { running: 0, title: '', tone: '' },
      handlers: { open: () => onOpen() },
    }).mount(host);
  }

  update(overview) {
    const active = new Set(overview.activeIds || []);
    const running = (overview.here || []).filter((extension) => active.has(extension.id));
    const failing = running.filter((extension) => extension.lastError).length;
    this._view.set({ running: running.length, title: PanelText.badge(running.length, failing), tone: failing ? 'warn' : '' }).flush();
  }
}
