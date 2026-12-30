import KeyboardHolder from '../keyboard/KeyboardHolder.js';

export default class TabNameEditor {
  static TEMPLATES = {
    tabNameBox: '<input class="tab-name-box" type="text" maxlength="100" autocomplete="off" spellcheck="false" aria-label="Tab name" res-prop="name" '
      + 'res-onkeydown="res.nameKey" res-onblur="res.nameLeft" res-onclick="res.nameHold" res-onmousedown="res.nameHold" res-oncontextmenu="res.nameHold">',
  };

  static SLOT = '<span class="tab-name-slot" res-prop="nameBox" res-use="tabNameBox"></span>';

  constructor({ store, strip }) {
    this._store = store;
    this._strip = strip;
    this._editing = null;
  }

  static nameOf(entry) {
    return entry.customTitle || entry.title || '';
  }

  handlers() {
    return {
      nameKey: (box, event) => this._onKey(box, event),
      nameLeft: (box) => this._finish(box, true),
      nameHold: (_box, event) => TabNameEditor._hold(event),
    };
  }

  begin(tabId) {
    const entry = this._store.get(tabId);
    if (!entry || !entry.tabElement) return;
    const shown = TabNameEditor.nameOf(entry);
    this._editing = tabId;
    this._strip.showNameBox(entry, [{ key: `name-${tabId}`, tabId, name: shown, shown }]);
    KeyboardHolder.toChrome();
    const box = entry.tabElement.querySelector('.tab-name-box');
    box.focus();
    box.select();
  }

  static _hold(event) {
    event.stopPropagation();
    if (event.type === 'contextmenu') event.preventDefault();
  }

  _onKey(box, event) {
    if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return;
    event.preventDefault();
    event.stopPropagation();
    this._finish(box, event.key === 'Enter');
    KeyboardHolder.toPage();
  }

  _finish(box, keep) {
    if (this._editing !== box.tabId) return;
    this._editing = null;
    const { tabId, shown } = box;
    const name = box.name.trim();
    const entry = this._store.get(tabId);
    if (entry) this._strip.showNameBox(entry, []);
    if (keep && name !== shown) window.tabAPI.rename(tabId, name);
  }
}
