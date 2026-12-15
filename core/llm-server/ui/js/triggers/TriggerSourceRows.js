import TriggerText from './TriggerText.js';

export default class TriggerSourceRows {
  static SAMPLE_HINT = {
    notification: 'The next notification the site shows in that scope is stored as the sample and not run. Or paste one below.',
    file: 'Copy a matching file into the folder: the first event is stored as the sample and not run. Or pick a file that is already there.',
    page: 'The next change the Page Watcher detects is stored as the sample and not run. Or use the monitor\'s latest check now.',
    webhook: 'POST anything to this URL: the first request is stored as the sample and not run. Or type one below.',
  };

  static rows(t, state) {
    const listening = t.status === 'awaiting_sample' || t.status === 'armed';
    if (t.kind === 'notification') return listening ? TriggerSourceRows._withHint(t, TriggerSourceRows._notification(t), 'notification') : [];
    if (t.kind === 'file') return listening ? TriggerSourceRows._withHint(t, TriggerSourceRows._folder(t, state), 'file') : [];
    if (t.kind === 'page') return listening ? TriggerSourceRows._withHint(t, TriggerSourceRows._page(t), 'page') : [];
    return TriggerSourceRows._webhook(t, state, listening);
  }

  static OTHER_KINDS = ['notification', 'file', 'page'];

  static secret(t, state) {
    const sec = state.secret;
    const webhook = !TriggerSourceRows.OTHER_KINDS.includes(t.kind);
    const shown = webhook && !!sec && (sec.required || sec.set || state.secretOpen);
    if (!shown) return { secretShown: false, secretSet: false, secretText: '', secretLink: [], secretOpen: false, secretPlaceholder: '', secretButtons: [] };
    const label = TriggerSourceRows._secretLabel((t.source && t.source.preset) || 'generic');
    const open = !!state.secretOpen;
    return {
      secretShown: true,
      secretSet: !!sec.set,
      secretText: sec.set
        ? label + ' set' + (sec.encrypted ? ' (encrypted)' : '')
        : label + ' not set' + (sec.required ? ': the trigger will not fire until it is' : ''),
      secretLink: open ? [] : [TriggerSourceRows.link('secret-open', sec.set ? 'Replace' : 'Enter it')],
      secretOpen: open,
      secretPlaceholder: 'paste the ' + label.toLowerCase(),
      secretButtons: open
        ? [TriggerSourceRows.button('secret-cancel', '', 'Cancel'), TriggerSourceRows.button('secret-save', '', 'Save', { primary: true })]
        : [],
    };
  }

  static button(act, icon, text, extra = {}) {
    return { key: act, act, icon, text, primary: false, disabled: false, decision: null, ...extra };
  }

  static link(act, text, version = null) {
    return { key: act, act, text, version };
  }

  static _withHint(t, rows, kind) {
    if (t.status !== 'awaiting_sample') return rows;
    return [...rows, { key: 'hint', kind: 'hint', text: TriggerSourceRows.SAMPLE_HINT[kind] }];
  }

  static _notification(t) {
    const s = t.source || {};
    const rows = [];
    if (s.tabPartition) rows.push(TriggerSourceRows._row('tab', s.tabTitle || s.tabUrl || s.tabPartition, s.tabUrl || ''));
    if (s.host) rows.push(TriggerSourceRows._row('site', s.host));
    return rows;
  }

  static _page(t) {
    const s = t.source || {};
    const rows = [TriggerSourceRows._row('page', s.url || ('monitor ' + (s.monitorId || '')), s.url || '', s.url || '', 'Copy URL')];
    if (s.name) rows.push(TriggerSourceRows._row('monitor', s.name));
    return rows;
  }

  static _folder(t, state) {
    const s = t.source || {};
    const events = Array.isArray(s.events) ? s.events.join(', ') : 'add, change';
    const rows = [
      TriggerSourceRows._row('folder', s.dir || '', s.dir || '', s.dir || '', 'Copy path'),
      TriggerSourceRows._row('match', (s.glob || '*') + ' · ' + events + (s.recursive ? ' · sub-folders' : '') + (s.allowWrite ? ' · may write' : '')),
    ];
    if (state.watch && state.watch.error) rows.push({ key: 'watch-error', kind: 'error', text: 'Not watching: ' + state.watch.error });
    return rows;
  }

  static _webhook(t, state, listening) {
    const urls = TriggerText.hookUrls(t, state.baseUrls);
    if (!urls.length || !listening) return [];
    const rows = [TriggerSourceRows._row(urls[0].key, urls[0].url, urls[0].url, urls[0].url, 'Copy URL')];
    if (urls.length > 1) {
      rows.push({ key: 'more', kind: 'more', urls: urls.slice(1).map((u) => TriggerSourceRows._row(u.key, u.url, '', u.url, 'Copy URL')) });
    }
    return TriggerSourceRows._withHint(t, rows, 'webhook');
  }

  static _row(scope, text, title = '', copyValue = null, copyTitle = '') {
    const copy = copyValue === null ? [] : [{ ...TriggerSourceRows.button('copy', 'COPY', ''), url: copyValue, title: copyTitle }];
    return { key: scope, kind: 'url', scope, text, title, copy };
  }

  static _secretLabel(preset) {
    if (preset === 'slack') return 'Slack signing secret';
    if (preset === 'github') return 'GitHub webhook secret';
    return 'Auth token';
  }
}
