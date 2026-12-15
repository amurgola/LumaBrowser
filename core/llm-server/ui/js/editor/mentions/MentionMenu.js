import CaretMenu from '../../dom/CaretMenu.js';
import MentionTrigger from './MentionTrigger.js';

const STROKE = 'fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const PERSON = `<svg viewBox="0 0 24 24" ${STROKE}><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`;
const BUILDING = `<svg viewBox="0 0 24 24" ${STROKE}><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/></svg>`;
const PLACE = `<svg viewBox="0 0 24 24" ${STROKE}><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>`;
const GROUP = `<svg viewBox="0 0 24 24" ${STROKE}><circle cx="9" cy="8" r="3.5"/><path d="M2 20a7 7 0 0 1 14 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 13.5a6 6 0 0 1 4 6.5"/></svg>`;
const NOTE = `<svg viewBox="0 0 24 24" ${STROKE}><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/></svg>`;
const SPARKLE = `<svg viewBox="0 0 24 24" ${STROKE}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>`;
const ICONS = {
  person: PERSON,
  character: PERSON,
  context: BUILDING,
  employer: BUILDING,
  organisation: BUILDING,
  place: PLACE,
  group: GROUP,
  thread: `<svg viewBox="0 0 24 24" ${STROKE}><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>`,
  task: `<svg viewBox="0 0 24 24" ${STROKE}><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/></svg>`,
  prompt: SPARKLE,
};
const GAP_PX = 4;
const MAX_LABEL_CHARACTERS = 60;

export default class MentionMenu {
  static PROMPT_KIND = 'prompt';

  constructor(host, surface, options) {
    this._host = host;
    this._surface = surface;
    this._options = options;
    this._trigger = null;
    this._sequence = 0;
    this._dismissed = '';
    this._promptRange = null;
    this._menu = new CaretMenu(host, { className: 'pe-mention-menu', onPick: (item) => this._pick(item) });
  }

  isOpen() {
    return this._menu.isOpen();
  }

  onKey(event) {
    if (event.key === 'Escape' && this.isOpen() && this._trigger) {
      this._dismiss(this._trigger);
      this.close();
      event.preventDefault();
      return true;
    }
    return this._menu.onKey(event);
  }

  close() {
    this._sequence += 1;
    this._trigger = null;
    this._menu.close();
    this._showPrompt(null);
  }

  async follow() {
    const trigger = this._triggerHere();
    if (!trigger) { this.close(); return; }
    const sequence = ++this._sequence;
    let found = { items: [] };
    try { found = (await this._options.search(trigger.query.trim())) || found; } catch (_) {}
    if (sequence !== this._sequence) return;
    const items = (found.items || []).map((item) => ({ ...item, icon: ICONS[item.kind] || NOTE }));
    const asPrompt = !items.length && trigger.query.trim() && this._canPrompt();
    if (!items.length && !asPrompt) { this.close(); return; }
    this._trigger = trigger;
    this._showPrompt(asPrompt ? { start: trigger.start, end: trigger.end } : null);
    this._place(this._menu.show(asPrompt ? [MentionMenu._promptRow(trigger.query)] : items), trigger);
  }

  _canPrompt() {
    return !!this._options.prompt && (!this._options.canPrompt || this._options.canPrompt());
  }

  _triggerHere() {
    const { start, end } = this._surface.selection;
    const trigger = MentionTrigger.at(this._surface.text, start, end);
    if (!trigger || (this._options.isMention && this._options.isMention(trigger.start))) return null;
    if (this._dismissed === this._key(trigger)) return null;
    this._dismissed = '';
    return trigger;
  }

  _key(trigger) {
    return `${trigger.start}:${this._surface.text.slice(Math.max(0, trigger.start - 24), trigger.start)}`;
  }

  _dismiss(trigger) {
    this._dismissed = this._key(trigger);
  }

  static _promptRow(query) {
    const words = query.trim();
    const label = words.length > MAX_LABEL_CHARACTERS ? `${words.slice(0, MAX_LABEL_CHARACTERS - 3)}...` : words;
    return { kind: MentionMenu.PROMPT_KIND, icon: SPARKLE, label: `Write: ${label}`, hint: 'Enter' };
  }

  _showPrompt(range) {
    const same = (range && this._promptRange && range.start === this._promptRange.start && range.end === this._promptRange.end) || (!range && !this._promptRange);
    this._promptRange = range;
    if (!same && this._options.onPrompt) this._options.onPrompt(range);
  }

  _place(pop, trigger) {
    const point = this._surface.pointAt(trigger.start);
    const widest = Math.max(0, this._host.clientWidth - pop.offsetWidth - GAP_PX);
    pop.style.left = `${Math.round(Math.min(Math.max(GAP_PX, point.left), widest))}px`;
    pop.style.top = `${Math.round(point.top + point.height + GAP_PX)}px`;
  }

  _pick(item) {
    const trigger = this._trigger;
    if (!trigger) return;
    this.close();
    this._dismiss(trigger);
    const { icon, ...picked } = item;
    if (picked.kind === MentionMenu.PROMPT_KIND) this._options.prompt(trigger);
    else this._options.pick(picked, trigger);
  }
}
