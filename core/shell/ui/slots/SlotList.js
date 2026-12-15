import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import DockPanel from './DockPanel.js';
import ToolbarButton from './ToolbarButton.js';

export default class SlotList {
  static LIST = '.slot-list';

  static TABBED_SLOTS = ['right-sidebar'];

  static TOGGLE_HOST_STYLE = `openCount ? '' : '${DockPanel.HIDDEN}'`;

  static mount(container, slotName) {
    return container.querySelector(SlotList.LIST) ? new SlotList(container, slotName) : null;
  }

  static templates(slotName) {
    const wrapper = (binding) => `<div class="slot-content slot-content--${slotName}" data-slot-content="${slotName}" `
      + `res-scope res-attr="{ 'data-extension-id': extensionId }"${binding}></div>`;
    return {
      'slotEntry:plain': wrapper(''),
      'slotEntry:tab': wrapper(' res-display="shown"'),
      'slotEntry:panel': wrapper(` res-style="hidden ? '${DockPanel.HIDDEN}' : ''"`),
      ...ToolbarButton.TEMPLATES,
    };
  }

  static wrapperKind(slotName) {
    if (SlotList.TABBED_SLOTS.includes(slotName)) return 'tab';
    return DockPanel.isToggleSlot(slotName) ? 'panel' : 'plain';
  }

  constructor(container, slotName) {
    this._slotName = slotName;
    this._list = container.querySelector(SlotList.LIST);
    SlotList._bindHost(container, slotName);
    this._view = new ResonantView({
      templates: SlotList.templates(slotName),
      state: { entries: [], openCount: 0, shown: true },
      handlers: { press: (entry, event) => SlotList._press(entry, event) },
    }).mount(container);
    this._view.flush();
  }

  addWrapper(extensionId, content) {
    const kind = SlotList.wrapperKind(this._slotName);
    this._put({ key: `wrapper:${extensionId}`, kind, extensionId, hidden: kind === 'panel', shown: kind !== 'tab' });
    const wrapper = this.wrapper(extensionId);
    SlotList._fill(wrapper, content);
    return wrapper;
  }

  addButton(extensionId, config) {
    this._put(ToolbarButton.entry(extensionId, config));
  }

  remove(extensionId) {
    const entries = this._view.state.entries;
    if (!entries.some((entry) => entry.extensionId === extensionId)) return false;
    this.adoptHandEdits();
    this._commit(this._view.state.entries.filter((entry) => entry.extensionId !== extensionId));
    return entries.some((entry) => entry.key === `button:${extensionId}`);
  }

  wrapper(extensionId) {
    return [...this._list.children].find((element) => element.hasAttribute('data-slot-content')
      && element.getAttribute('data-extension-id') === extensionId) || null;
  }

  has(extensionId) {
    return !!this._entry(`wrapper:${extensionId}`);
  }

  showOnly(extensionId) {
    this._commit(this._view.state.entries.map((entry) => (entry.kind === 'tab'
      ? SlotList._with(entry, { shown: entry.extensionId === extensionId }) : entry)));
  }

  isHidden(extensionId) {
    const entry = this._entry(`wrapper:${extensionId}`);
    return !!(entry && entry.hidden);
  }

  setHidden(extensionId, hidden) {
    this._change(`wrapper:${extensionId}`, { hidden });
  }

  setOpen(extensionId, open) {
    this._change(`button:${extensionId}`, { open });
  }

  adoptHandEdits() {
    this._commit(this._view.state.entries.map((entry) => {
      const element = entry.kind === 'panel' ? this.wrapper(entry.extensionId) : null;
      return element ? SlotList._with(entry, { hidden: element.classList.contains(DockPanel.HIDDEN) }) : entry;
    }));
  }

  toggleShown() {
    this._view.set({ shown: !this._view.state.shown }).flush();
    return this._view.state.shown;
  }

  isShown() {
    return this._view.state.shown;
  }

  _entry(key) {
    return this._view.state.entries.find((entry) => entry.key === key) || null;
  }

  _put(entry) {
    const entries = this._view.state.entries;
    const at = entries.findIndex((existing) => existing.key === entry.key);
    this._commit(at < 0 ? [...entries, entry] : entries.map((existing, index) => (index === at ? entry : existing)));
  }

  _change(key, changes) {
    this._commit(this._view.state.entries.map((entry) => (entry.key === key ? SlotList._with(entry, changes) : entry)));
  }

  _commit(entries) {
    const openCount = entries.filter((entry) => entry.kind === 'panel' && !entry.hidden).length;
    this._view.set({ entries, openCount }).flush();
  }

  static _with(entry, changes) {
    return Object.keys(changes).every((name) => entry[name] === changes[name]) ? entry : { ...entry, ...changes };
  }

  static _bindHost(container, slotName) {
    container.setAttribute('res-display', 'shown');
    if (DockPanel.isToggleSlot(slotName)) container.setAttribute('res-style', SlotList.TOGGLE_HOST_STYLE);
  }

  static _fill(wrapper, content) {
    if (typeof content === 'string') wrapper.innerHTML = content;
    else if (content instanceof HTMLElement) wrapper.appendChild(content);
  }

  static _press(entry, event) {
    if (typeof entry.onClick === 'function') entry.onClick.call(event.currentTarget, event);
  }
}
