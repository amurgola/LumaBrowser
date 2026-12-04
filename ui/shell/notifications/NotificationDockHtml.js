import HtmlEscaper from '../../../core/llm-server/ui/js/format/HtmlEscaper.js';

export default class NotificationDockHtml {
  static MINIMISE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  static EMPTY_TEXT = 'Alerts from tabs, models and add-ons collect here.';

  static render(entries, { now = new Date(), maxHeight = null } = {}) {
    const cap = Number.isFinite(maxHeight) ? ` style="max-height:${Math.round(maxHeight)}px"` : '';
    return `<div class="notif-drawer"${cap} role="dialog" aria-label="Notifications">`
      + NotificationDockHtml._head(entries.length > 0)
      + `<div class="notif-drawer-list">${NotificationDockHtml._list(entries, now)}</div></div>`;
  }

  static _head(hasEntries) {
    const clear = hasEntries ? '<button class="luma-btn ghost luma-btn--sm notif-drawer-clear" data-bd-action="notif-clear">Clear</button>' : '';
    return '<div class="notif-drawer-head"><span class="notif-drawer-title">Notifications</span>' + clear
      + `<button class="notif-drawer-min" data-bd-action="notif-minimise" title="Minimise (Esc)" aria-label="Minimise">${NotificationDockHtml.MINIMISE_ICON}</button></div>`;
  }

  static _list(entries, now) {
    if (!entries.length) return `<div class="notif-empty">${NotificationDockHtml.EMPTY_TEXT}</div>`;
    const firstSeen = entries.findIndex((entry) => entry.seen);
    return entries.map((entry, index) => {
      const divider = index === firstSeen && index > 0 ? '<div class="notif-earlier">Earlier</div>' : '';
      return divider + NotificationDockHtml._row(entry, index, now);
    }).join('');
  }

  static _row(entry, index, now) {
    const esc = HtmlEscaper.escape;
    const classes = ['notif-row'];
    if (entry.kind !== 'plain') classes.push(`is-${entry.kind}`);
    if (entry.seen) classes.push('is-seen');
    return `<div class="${classes.join(' ')}" data-bd-index="${index}">`
      + `<div class="notif-row-text" title="${esc(entry.message)}">${esc(entry.message)}</div>`
      + `<time class="notif-row-time">${esc(NotificationDockHtml.timeText(entry.time, now))}</time>`
      + NotificationDockHtml._actionButton(entry)
      + '</div>';
  }

  static _actionButton(entry) {
    if (!entry.action) return '';
    const esc = HtmlEscaper.escape;
    return `<button class="luma-btn luma-btn--sm notif-row-action" data-bd-action="notif-run" data-bd-id="${esc(entry.id)}">${esc(entry.action.label)}</button>`;
  }

  static timeText(time, now = new Date()) {
    const date = time instanceof Date ? time : new Date(time);
    const clock = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (date.toDateString() === now.toDateString()) return clock;
    return `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${clock}`;
  }
}
