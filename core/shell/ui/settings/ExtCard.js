import UiParts from '../../../llm-server/ui/js/templates/UiParts.js';

export default class ExtCard {
  static OPEN_CLASS = 'is-open';

  static CARD = '<div class="ext-item ext-list-item" '
    + 'res-style="(item.dim ? \'ext-list-item--disabled is-dim \' : \'\') + (item.failed ? \'ext-list-item--error \' : \'\') + (item.open ? \'is-open\' : \'\')" '
    + 'res-attr="{ \'data-card-id\': item.id, \'data-ext-id\': item.extId || null, \'data-store-id\': item.storeId || null }">'
    + '<div class="ext-item-head">'
    + '<input type="checkbox" class="ext-item-check" res-display="item.hasCheck" res-prop="checked" res-onchange="res.cardCheck" '
    + 'res-style="item.checkCls" res-attr="{ disabled: item.checkDisabled, title: item.checkTitle, \'aria-label\': item.name + \' active\' }">'
    + '<img class="ext-item-icon" alt="" res-display="item.icon" res-attr="{ src: item.icon || null }">'
    + '<span class="ext-item-icon ext-item-initial" aria-hidden="true" res-display="!item.icon" res-prop="initial"></span>'
    + '<div class="ext-item-text ext-list-item-info" res-onclick="res.cardFold" res-attr="{ \'data-card-fold\': item.hasTray ? \'\' : null }">'
    + '<div class="ext-item-title"><span class="ext-item-name ext-list-item-name" res-prop="name"></span>'
    + '<span class="ext-item-version ext-list-item-version" res-display="item.versionText" res-prop="versionText"></span>'
    + '<span class="ext-item-version" res-display="item.meta" res-prop="meta"></span></div>'
    + '<div class="ext-item-summary ext-list-item-desc" res-display="item.summary" res-prop="summary" res-attr="{ title: item.summary || null }"></div>'
    + '</div>'
    + '<span class="ext-item-status" res-display="item.statusText" res-style="item.statusTone ? \'is-\' + item.statusTone : \'\'" res-prop="statusText"></span>'
    + UiParts.button({
      labelProp: 'primaryLabel', on: 'cardPrimary', small: true, cls: 'ext-item-primary',
      display: 'item.primaryLabel', style: 'item.primaryCls',
      attrs: 'disabled: item.primaryDisabled, title: item.primaryTitle || null',
    })
    + '<button type="button" class="ext-item-chev" data-card-fold res-display="item.hasTray" res-onclick="res.cardFold" '
    + 'res-attr="{ \'aria-expanded\': item.open ? \'true\' : \'false\', \'aria-label\': (item.open ? \'Hide\' : \'Show\') + \' details for \' + item.name, '
    + 'title: item.open ? \'Hide details\' : \'Show details\' }"><svg class="icon" aria-hidden="true"><use href="#i-chevron-down"/></svg></button>'
    + '</div>'
    + '<div class="ext-item-tray" res-display="item.hasTray">'
    + '<div class="ext-item-tray-inner" res-prop="trayParts" res-use="extTray" res-use-by="kind"></div></div></div>';

  static TRAY_LINE = '<div res-style="item.cls" res-prop="text" res-attr="{ \'data-live\': item.live ? \'1\' : null }"></div>';
  static TRAY_TEXT = '<p res-style="item.cls" res-prop="text"></p>';
  static TRAY_DETAILS = '<div class="ext-item-details" res-prop="details" res-use="extDetail"></div>';
  static TRAY_TAGS = '<div class="ext-list-item-tags" res-prop="tags" res-use="extTag"></div>';
  static TRAY_ACTIONS = '<div class="ext-item-actions" res-prop="actions" res-use="extAction"></div>';

  static DETAIL = '<div class="ext-item-detail"><span class="ext-item-detail-label" res-prop="label"></span>'
    + '<span class="ext-item-detail-value" res-style="item.mono ? \'is-mono\' : \'\'" res-prop="value"></span></div>';

  static TAG = '<span class="luma-badge" res-style="item.tone" res-attr="{ title: item.title }"><span res-prop="name"></span>'
    + '<span class="ext-tag-state" res-display="item.missing">missing</span></span>';

  static ACTION = UiParts.button({
    labelProp: 'label', on: 'cardAction', small: true, cls: 'ext-item-action', style: 'item.cls',
    attrs: 'disabled: item.disabled, title: item.title || null',
  });

  static TEMPLATES = {
    extCard: ExtCard.CARD,
    extTray: ExtCard.TRAY_TEXT,
    'extTray:line': ExtCard.TRAY_LINE,
    'extTray:details': ExtCard.TRAY_DETAILS,
    'extTray:tags': ExtCard.TRAY_TAGS,
    'extTray:actions': ExtCard.TRAY_ACTIONS,
    extDetail: ExtCard.DETAIL,
    extTag: ExtCard.TAG,
    extAction: ExtCard.ACTION,
  };

  static card(spec) {
    const check = spec.check || null;
    const primary = spec.primary || null;
    const card = {
      key: spec.id,
      id: spec.id,
      extId: spec.extId || '',
      storeId: spec.storeId || '',
      name: spec.name || '',
      versionText: spec.version ? `v${spec.version}` : '',
      meta: spec.meta || '',
      summary: spec.summary || '',
      icon: spec.icon || '',
      initial: ExtCard.initial(spec.name),
      dim: !!spec.dim,
      failed: !!spec.error,
      open: !!spec.open,
      hasCheck: !!check,
      checked: !!(check && check.checked),
      checkDisabled: !!(check && check.disabled),
      checkCls: (check && check.cls) || '',
      checkTitle: check ? ExtCard._checkTitle(check, spec.name) : '',
      primaryAction: (primary && primary.action) || '',
      primaryLabel: (primary && primary.label) || '',
      primaryCls: (primary && primary.cls) || '',
      primaryDisabled: !!(primary && primary.disabled),
      primaryTitle: (primary && primary.title) || '',
      statusText: '',
      statusTone: '',
      ownStatus: spec.status || (spec.error ? { text: 'Error', tone: 'bad' } : null),
      outcome: null,
      liveError: '',
      source: spec,
      hasTray: false,
      trayParts: [],
    };
    ExtCard._compose(card);
    return card;
  }

  static initial(name) {
    return String(name || '?').trim().charAt(0).toUpperCase() || '?';
  }

  static toggle(card) {
    card.open = !card.open;
    return card.open;
  }

  static setOutcome(card, outcome) {
    card.outcome = outcome || null;
    if (outcome && outcome.detail) card.open = true;
    ExtCard._compose(card);
  }

  static setError(card, message) {
    card.liveError = String(message || '');
    card.failed = true;
    card.open = true;
    ExtCard._compose(card);
  }

  static setButton(card, button, { label, disabled }) {
    if (button === 'primary') {
      card.primaryLabel = label;
      card.primaryDisabled = !!disabled;
      return;
    }
    Object.assign(card.source.actions[button.index], { label, disabled: !!disabled });
    ExtCard._compose(card);
  }

  static buttonLabel(card, button) {
    return button === 'primary' ? card.primaryLabel : button.label;
  }

  static actions(cardId, actions) {
    return (actions || []).map((action, index) => ({
      key: `${action.action}:${index}`,
      id: action.action,
      index,
      target: cardId,
      label: action.label,
      cls: `${action.danger ? 'danger ' : ''}${action.cls || ''}`.trim(),
      disabled: !!action.disabled,
      title: action.title || '',
    }));
  }

  static _checkTitle(check, name) {
    return check.title || (check.checked ? `Active. Clear to turn ${name} off` : `Inactive. Check to turn ${name} on`);
  }

  static _ownParts(spec) {
    const parts = [];
    if (spec.error) parts.push(ExtCard._line('error', spec.error, 'ext-item-error ext-list-item-error'));
    if (spec.description) parts.push({ key: 'desc', kind: 'text', text: spec.description, cls: 'ext-item-desc' });
    if (spec.details && spec.details.length) {
      parts.push({ key: 'details', kind: 'details', details: spec.details.map((d, i) => ({ key: `${d.label}:${i}`, label: d.label, value: String(d.value), mono: !!d.mono })) });
    }
    if (spec.tags && spec.tags.length) parts.push({ key: 'tags', kind: 'tags', tags: spec.tags.map((tag, i) => ({ key: `${tag.name}:${i}`, ...tag })) });
    if (spec.reason) parts.push({ key: 'reason', kind: 'text', text: spec.reason, cls: 'ext-item-desc ext-list-item-reason' });
    if (spec.actions && spec.actions.length) parts.push({ key: 'actions', kind: 'actions', actions: ExtCard.actions(spec.id, spec.actions) });
    return parts;
  }

  static _line(key, text, cls, live = false) {
    return { key, kind: 'line', text: String(text), cls, live };
  }

  static _compose(card) {
    const status = card.outcome || card.ownStatus;
    card.statusText = status ? status.text : '';
    card.statusTone = (status && status.tone) || '';
    const lead = [];
    if (card.liveError) lead.push(ExtCard._line('live', card.liveError, 'ext-item-error ext-list-item-error', true));
    if (card.outcome && card.outcome.detail) {
      lead.push(ExtCard._line('outcome', card.outcome.detail, card.outcome.tone === 'bad' ? 'ext-item-error' : 'ext-item-outcome'));
    }
    card.trayParts = lead.concat(ExtCard._ownParts(card.source));
    card.hasTray = card.trayParts.length > 0;
  }
}
