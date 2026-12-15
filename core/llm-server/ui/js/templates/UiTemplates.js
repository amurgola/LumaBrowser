import ChatIcons from '../chat/ChatIcons.js';

export default class UiTemplates {
  static NOTICE_KINDS = ['info', 'ok', 'warn', 'bad'];
  static NOTICE_DISMISS_LABEL = 'Dismiss';

  static BADGE = '<span class="luma-badge" res-prop="label" res-style="item.tone || \'\'"></span>';

  static CHIP = '<span class="luma-chip" res-prop=""></span>';

  static ACTION = '<button type="button" class="luma-btn luma-btn--sm" res-prop="label" res-style="item.tone || \'\'" '
    + 'res-onclick="res.action" res-attr="{ title: item.title || null, disabled: item.disabled === true, \'data-action\': item.id }"></button>';

  static MENU_ITEM = '<button type="button" class="luma-menu-item" role="menuitem" res-prop="label" '
    + 'res-style="item.danger ? \'danger\' : \'\'" res-onclick="res.menu" '
    + 'res-attr="{ disabled: item.disabled === true, \'data-id\': item.id }"></button>';
  static MENU_SEPARATOR = '<div class="luma-menu-sep" role="separator"></div>';

  static KEY_VALUE = '<div class="luma-kv-row"><span class="luma-kv-key" res-prop="label"></span>'
    + '<span class="luma-kv-val" res-prop="value"></span></div>';

  static STAT = '<div class="luma-stat"><span class="luma-stat-value" res-prop="value"></span>'
    + '<span class="luma-stat-label" res-prop="label"></span></div>';

  static NOTICE = '<div class="luma-callout luma-notice" res-style="item.classes" '
    + 'res-attr="{ role: item.kind === \'bad\' ? \'alert\' : \'status\' }">'
    + '<div class="luma-notice-body" res-prop="parts" res-use="noticePart" res-use-by="kind"></div>'
    + '<div class="luma-notice-controls" res-display="item.dismissible || item.actionLabel">'
    + '<button type="button" class="luma-btn luma-btn--sm luma-notice-action" res-prop="actionLabel" '
    + 'res-display="item.actionLabel" res-onclick="res.noticeAction" '
    + 'res-attr="{ title: item.actionTitle || null, disabled: item.actionBusy === true }"></button>'
    + `<button type="button" class="luma-notice-x" aria-label="${UiTemplates.NOTICE_DISMISS_LABEL}" `
    + `title="${UiTemplates.NOTICE_DISMISS_LABEL}" res-display="item.dismissible" res-onclick="res.dismissNotice">${ChatIcons.x}</button></div></div>`;
  static NOTICE_LINE = '<div class="luma-notice-line" res-prop="text"></div>';
  static NOTICE_TITLE = '<div class="luma-notice-title" res-prop="text"></div>';
  static NOTICE_LIST = '<ul res-prop="items" res-use="noticeListItem" res-attr="{ class: item.cls || null }"></ul>';
  static NOTICE_LIST_ITEM = '<li res-prop="text"></li>';

  static TEMPLATES = {
    badge: UiTemplates.BADGE,
    chip: UiTemplates.CHIP,
    action: UiTemplates.ACTION,
    menuItem: UiTemplates.MENU_ITEM,
    'menuItem:sep': UiTemplates.MENU_SEPARATOR,
    keyValue: UiTemplates.KEY_VALUE,
    stat: UiTemplates.STAT,
    notice: UiTemplates.NOTICE,
    noticePart: UiTemplates.NOTICE_LINE,
    'noticePart:title': UiTemplates.NOTICE_TITLE,
    'noticePart:list': UiTemplates.NOTICE_LIST,
    noticeListItem: UiTemplates.NOTICE_LIST_ITEM,
  };

  static noticeKind(kind) {
    return UiTemplates.NOTICE_KINDS.includes(kind) ? kind : 'info';
  }

  static notice(notice, { key = 'notice', cls = '', dismissible = true } = {}) {
    const kind = UiTemplates.noticeKind(notice && notice.kind);
    const given = notice || {};
    const actionLabel = given.action && typeof given.action.run === 'function' ? String(given.action.label || 'Open') : '';
    const lines = (given.text ? [given.text] : []).concat(Array.isArray(given.lines) ? given.lines : [])
      .filter((line) => line != null && String(line) !== '');
    const parts = (notice && notice.title ? [{ key: 'title', kind: 'title', text: String(notice.title) }] : [])
      .concat(lines.map((line, index) => ({ key: 'line' + index, kind: 'line', text: String(line) })))
      .concat(UiTemplates._noticeList(given));
    const actionTitle = actionLabel && given.action.title ? String(given.action.title) : '';
    return {
      key, kind, classes: (kind + ' ' + cls).trim(), parts, actionLabel, actionTitle, actionBusy: false,
      dismissible: dismissible !== false,
    };
  }

  static _noticeList(given) {
    if (!Array.isArray(given.list) || !given.list.length) return [];
    const items = given.list.map((text, index) => ({ key: 'item' + index, text: String(text) }));
    return [{ key: 'list', kind: 'list', cls: given.listCls || '', items }];
  }

  static registerAll(resonant) {
    for (const [name, html] of Object.entries(UiTemplates.TEMPLATES)) resonant.registerTemplate(name, html);
  }
}
