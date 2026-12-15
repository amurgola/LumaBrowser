import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';
import WidgetDom from './WidgetDom.js';
import WorkLogStyles from '../worklog/WorkLogStyles.js';

export default class DigestView {
  static LIMIT = 20;
  static STYLE_ID = 'hub-digest-styles';
  static EMPTY = 'No digest yet. One is written at each of your digest times when there is something to tell you.';

  static CSS = `
.hub-dg { display: flex; flex-direction: column; gap: var(--space-3); padding: var(--space-3) var(--space-4) var(--space-4); }
.hub-dg-bar { display: flex; align-items: center; gap: var(--space-2); }
.hub-dg-when { flex: 1; min-width: 0; color: var(--text-secondary); font-size: var(--text-sm); }
.hub-dg-nav { height: 24px; border: 0; background: transparent; color: var(--text-secondary); font: inherit; font-size: var(--text-sm);
  font-weight: var(--weight-medium); padding: 0 var(--space-2); border-radius: var(--radius-md); cursor: pointer; transition: background-color var(--dur-fast) var(--ease), color var(--dur-fast) var(--ease); }
.hub-dg-nav:hover:not(:disabled) { background: var(--surface-hover); color: var(--text-primary); }
.hub-dg-nav:disabled { opacity: 0.4; cursor: default; }
.hub-dg-nav:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.hub-dg-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.hub-dg-entry { display: flex; align-items: flex-start; gap: var(--space-3); padding: 0 0 var(--space-2); }
.hub-dg-entry + .hub-dg-entry { padding-top: var(--space-2); border-top: 1px solid var(--border-soft); }
.hub-dg-line { flex: 1; min-width: 0; color: var(--text-primary); font-size: var(--text-md); line-height: var(--leading); overflow-wrap: anywhere; }
button.hub-dg-line { border: 0; background: transparent; font: inherit; font-size: var(--text-md); text-align: left; padding: 0 var(--space-1); margin: 0 calc(-1 * var(--space-1));
  border-radius: var(--radius-sm); cursor: pointer; transition: background-color var(--dur-fast) var(--ease); }
button.hub-dg-line:hover { background: var(--surface-hover); }
button.hub-dg-line:focus-visible { outline: none; box-shadow: var(--focus-ring); }
.hub-dg-entry .hub-wl-tag { flex: 0 0 auto; margin-top: 2px; }
.hub-dg-empty { color: var(--text-secondary); font-size: var(--text-sm); }
.hub-dg-error { color: var(--danger); font-size: var(--text-sm); }
.hub-dg-error:empty { display: none; }`;

  static MARKUP = '<div class="hub-dg-error" role="alert" res="digestError" res-display="digestError"></div>'
    + `<div class="hub-dg-empty" res-display="!hasDigest">${DigestView.EMPTY}</div>`
    + '<div class="hub-dg-bar" res-display="hasDigest"><span class="hub-dg-when" res="when"></span>'
    + '<button type="button" class="hub-dg-nav hub-dg-earlier" res-attr="{ disabled: !canEarlier }" res-onclick="res.earlier">Earlier</button>'
    + '<button type="button" class="hub-dg-nav hub-dg-later" res-attr="{ disabled: !canLater }" res-onclick="res.later">Later</button></div>'
    + '<ol class="hub-dg-list" res-display="hasDigest" res-attr="{ \'aria-label\': listLabel }"><li res="entries" res-use="digestEntry" res-use-by="lineKind"></li></ol>';

  static TEMPLATES = {
    digestEntry: '<li class="hub-dg-entry"><span class="hub-dg-line" res-prop="text" res-attr="{ title: item.title }"></span><span res-include="contextTag"></span></li>',
    'digestEntry:open': '<li class="hub-dg-entry"><button type="button" class="hub-dg-line" res-prop="text" res-attr="{ title: item.title }" res-onclick="res.openEntry"></button>'
      + '<span res-include="contextTag"></span></li>',
    contextTag: HubWidgetTemplates.CONTEXT_TAG,
  };

  constructor({ call, now = () => Date.now(), open = null }) {
    this._call = call;
    this._now = now;
    this._open = open;
    this._view = null;
    this._digests = [];
    this._shown = 0;
  }

  async mount(container) {
    this.attach(container);
    await this.refresh();
  }

  attach(container) {
    const doc = container.ownerDocument;
    DigestView.ensureStyles(doc);
    WorkLogStyles.ensure(doc);
    const root = doc.createElement('div');
    root.className = 'hub-dg';
    container.appendChild(root);
    this._view = new ResonantView({
      markup: DigestView.MARKUP,
      templates: DigestView.TEMPLATES,
      state: { digestError: '', hasDigest: false, when: '', canEarlier: false, canLater: false, listLabel: '', entries: [] },
      handlers: {
        earlier: () => this._move(1),
        later: () => this._move(-1),
        openEntry: (row) => this._open(row.entry),
      },
    }).mount(root);
  }

  async refresh() {
    try {
      this.paint(await this.load());
    } catch (error) {
      this._showError(error);
    }
    if (this._view) await this._view.settled();
  }

  async load() {
    const digests = DigestView._resultOf(await this._call('DigestService.list', [{ limit: DigestView.LIMIT }]));
    return Array.isArray(digests) ? digests : [];
  }

  static _resultOf(reply) {
    if (reply && reply.success === false) throw new Error(reply.error || 'The digests could not be read.');
    return reply && typeof reply === 'object' && !Array.isArray(reply) && 'result' in reply ? reply.result : reply;
  }

  paint(digests) {
    const newestChanged = !this._digests.length || !digests.length || digests[0].id !== this._digests[0].id;
    this._digests = digests;
    if (newestChanged || this._shown >= digests.length) this._shown = 0;
    this._draw();
  }

  settled() {
    return this._view ? this._view.settled() : Promise.resolve();
  }

  static ensureStyles(doc = document) {
    if (!doc || doc.getElementById(DigestView.STYLE_ID)) return;
    const style = doc.createElement('style');
    style.id = DigestView.STYLE_ID;
    style.textContent = DigestView.CSS;
    (doc.head || doc.documentElement).appendChild(style);
  }

  _draw() {
    if (!this._view) return;
    const digest = this._digests[this._shown] || null;
    const when = digest ? this._when(digest) : '';
    this._view.set({
      digestError: '',
      hasDigest: !!digest,
      when,
      canEarlier: !!digest && this._shown < this._digests.length - 1,
      canLater: this._shown > 0,
      listLabel: digest ? `Digest of ${when}` : '',
      entries: digest ? (digest.entries || []).map((entry, index) => this._entryRow(digest, entry, index)) : [],
    });
  }

  _entryRow(digest, entry, index) {
    const context = entry.contextId && entry.contextName ? { name: entry.contextName, color: entry.contextColor } : null;
    return {
      key: `${digest.id}:${index}`,
      lineKind: this._open && (entry.taskId || entry.threadId) ? 'open' : '',
      entry,
      text: entry.line || entry.title || '',
      title: entry.title || '',
      ...HubWidgetTemplates.contextTagFields(context),
    };
  }

  _move(step) {
    this._shown = Math.min(Math.max(this._shown + step, 0), this._digests.length - 1);
    this._draw();
  }

  _when(digest) {
    const day = WidgetDom.dayLabel(WidgetDom.dayKey(digest.slotAt), this._now());
    return `${day}, ${WidgetDom.formatTime(digest.slotAt)}`;
  }

  _showError(error) {
    if (this._view) this._view.state.digestError = error ? String((error && error.message) || error) : '';
  }
}
