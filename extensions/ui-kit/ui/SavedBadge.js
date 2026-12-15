import ExtIcons from './ExtIcons.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class SavedBadge {
  static VISIBLE_MS = 1600;

  static HOST = `<span class="luma-saved" res-style="on ? 'is-on' : ''">${ExtIcons.CHECK}<span res="text"></span></span>`;

  static _badges = new WeakMap();

  static flash(anchor, text) {
    if (!anchor) return;
    const badge = SavedBadge._badgeAfter(anchor);
    badge.view.set({ text: text || 'Saved', on: true }).flush();
    clearTimeout(badge.timer);
    badge.timer = setTimeout(() => badge.view.set({ on: false }).flush(), SavedBadge.VISIBLE_MS);
  }

  static _badgeAfter(anchor) {
    const existing = anchor.nextElementSibling;
    if (existing && SavedBadge._badges.has(existing)) return SavedBadge._badges.get(existing);
    anchor.insertAdjacentHTML('afterend', SavedBadge.HOST);
    const host = anchor.nextElementSibling;
    const badge = { view: new ResonantView({ state: { text: '', on: false } }).mount(host), timer: null };
    SavedBadge._badges.set(host, badge);
    return badge;
  }
}
