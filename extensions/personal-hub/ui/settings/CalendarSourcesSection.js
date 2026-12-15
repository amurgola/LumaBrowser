import HtmlEscaper from '../../../../core/llm-server/ui/js/format/HtmlEscaper.js';
import Dialogs from '../../../../core/llm-server/ui/js/dialogs/Dialogs.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import IntervalPicker from '../../../ui-kit/ui/IntervalPicker.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';
import SourceStatus from './SourceStatus.js';

export default class CalendarSourcesSection extends HubSection {
  static KINDS = [
    { value: 'ics', label: 'ICS feed URL' },
    { value: 'google-session', label: 'Google Calendar (signed-in tab)' },
    { value: 'microsoft-session', label: 'Microsoft 365 (signed-in tab)', manual: false },
    { value: 'google', label: 'Google Calendar (OAuth app)' },
    { value: 'microsoft', label: 'Microsoft 365 (OAuth app)' },
  ];
  static SITE_SETUPS = [{ value: 'google', label: 'Google Calendar' }, { value: 'microsoft', label: 'Microsoft 365' }];
  static SITE_SETUP_NOTE = (label) => `${label} is in front. Sign in there if it asks, then press "Show calendar in Hub" at the top of the page.`;
  static NO_SIGN_IN_KINDS = ['ics', 'google-session', 'microsoft-session'];
  static OAUTH_KINDS = ['google', 'microsoft'];
  static DEFAULT_INTERVAL_MS = 900000;
  static DEFAULT_COLOR = '#2563eb';
  static DEFAULT_TENANT = 'common';
  static ICS_HELP = 'Google: calendar settings > Secret address in iCal format (an embed or share link also works when the calendar is public). Outlook: Publish calendar > ICS link. Proton: Share > link.';
  static SESSION_HELP = 'Paste the embed link of the calendar (calendar.google.com/calendar/embed?src=...), share link or id. Events are read as the Google account signed in in your persisted Google tab; no OAuth app needed. If the calendar is public it works without a sign-in too.';
  static CLEARED_FIELDS = ['label', 'url', 'sessionCalendar', 'authUser', 'clientId', 'clientSecret', 'calendarId'];

  static MARKUP = HubSettingsTemplates.heading('Calendars', { countVar: 'count', countId: 'calCount' })
    + '<div class="luma-field-help">Every calendar here is synced into one agenda. Calendars of a signed-in Google or Microsoft tab are ticked under Connections; add the rest (a Proton share link, a published Outlook feed, an OAuth app) by hand.</div>'
    + '<div class="ext-layout-inline ext-layout-inline--gap-sm ext-mt-8">'
    + '<span class="luma-field-help" style="margin-top:0;">Set up from the calendar\'s site:</span>'
    + CalendarSourcesSection.SITE_SETUPS.map((s) => HubSettingsTemplates.button(s.label, `siteSetup_${s.value}`).replace('<button ', `<button data-site-setup="${s.value}" `)).join('')
    + '</div>'
    + '<div class="luma-list ext-mt-8" id="ext-hub-calList" res="calendars" res-use="hubSourceRow" res-use-by="kind" res-empty="calEmpty" res-container></div>'
    + '<details class="ext-details ext-mt-12" id="ext-hub-calAdd">'
    + '<summary>Add a calendar by hand</summary>'
    + '<div class="ext-form-grid ext-mt-8" res="form">'
    + CalendarSourcesSection._field('Kind', '<select class="luma-field-select" id="ext-hub-calKind" res-prop="kind" res-options="kindOptions"></select>')
    + CalendarSourcesSection._field('Label', '<input type="text" class="luma-field-input" id="ext-hub-calLabel" placeholder="Work (Acme)" res-prop="label">')
    + CalendarSourcesSection._field('Colour', '<input type="color" class="luma-field-input" id="ext-hub-calColor" res-prop="color">')
    + CalendarSourcesSection._field('ICS URL', '<input type="text" class="luma-field-input" id="ext-hub-calUrl" placeholder="https://calendar.google.com/calendar/ical/.../basic.ics" res-prop="url">'
      + `<div class="luma-field-help">${HtmlEscaper.escape(CalendarSourcesSection.ICS_HELP)}</div>`, { kinds: ['ics'], full: true })
    + CalendarSourcesSection._field('Calendar link or id', '<input type="text" class="luma-field-input" id="ext-hub-calSessionCalendar" placeholder="https://calendar.google.com/calendar/embed?src=...%40group.calendar.google.com" res-prop="sessionCalendar">'
      + `<div class="luma-field-help">${HtmlEscaper.escape(CalendarSourcesSection.SESSION_HELP)}</div>`, { kinds: ['google-session'], full: true })
    + CalendarSourcesSection._field('Google account number (optional)', '<input type="text" class="luma-field-input" id="ext-hub-calAuthUser" placeholder="0" res-prop="authUser">'
      + '<div class="luma-field-help">When several Google accounts are signed in: 0 for the first, 1 for the second, as in calendar.google.com/calendar/u/1.</div>', { kinds: ['google-session'] })
    + CalendarSourcesSection._field('OAuth client id', '<input type="text" class="luma-field-input" id="ext-hub-calClientId" res-prop="clientId">', { kinds: CalendarSourcesSection.OAUTH_KINDS })
    + CalendarSourcesSection._field('OAuth client secret', '<input type="password" class="luma-field-input" id="ext-hub-calClientSecret" res-prop="clientSecret">', { kinds: CalendarSourcesSection.OAUTH_KINDS })
    + CalendarSourcesSection._field('Tenant', `<input type="text" class="luma-field-input" id="ext-hub-calTenant" placeholder="${CalendarSourcesSection.DEFAULT_TENANT}" res-prop="tenant">`, { kinds: ['microsoft'] })
    + CalendarSourcesSection._field('Calendar id (optional)', '<input type="text" class="luma-field-input" id="ext-hub-calCalendarId" placeholder="primary" res-prop="calendarId">', { kinds: CalendarSourcesSection.OAUTH_KINDS })
    + `<div class="luma-field ext-form-grid-full" data-kind="google microsoft" ${CalendarSourcesSection._kindDisplay(CalendarSourcesSection.OAUTH_KINDS)}>`
    + '<div class="luma-field-help">Register this redirect URI on the OAuth client: <code class="luma-code-inline" id="ext-hub-calRedirect" res-prop="callbackUrl"></code></div></div>'
    + CalendarSourcesSection._field('Sync', HubSettingsTemplates.INTERVAL_SLOT)
    + '</div>'
    + HubSettingsTemplates.buttons(HubSettingsTemplates.button('Add calendar', 'add', { id: 'ext-hub-calAddBtn', small: false }))
    + '</details>';

  static TEMPLATES = {
    ...HubSettingsTemplates.TEMPLATES,
    calEmpty: UiParts.empty('No calendars yet.', { plain: true }),
  };

  constructor(tab) {
    super(tab);
    this._sources = [];
    this._view = null;
    this._interval = null;
    this._callbackUrl = '';
  }

  html() {
    return HubSettingsTemplates.host('calSection');
  }

  bind(container) {
    super.bind(container);
    const siteSetups = Object.fromEntries(CalendarSourcesSection.SITE_SETUPS.map((s) => [`siteSetup_${s.value}`, () => this._openSiteSetup(s.value)]));
    this._view = new ResonantView({
      markup: CalendarSourcesSection.MARKUP,
      templates: CalendarSourcesSection.TEMPLATES,
      state: {
        count: '0',
        calendars: [],
        kindOptions: CalendarSourcesSection.KINDS.filter((k) => k.manual !== false).map((k) => ({ value: k.value, label: k.label })),
        form: CalendarSourcesSection._emptyForm(this._callbackUrl),
      },
      handlers: { ...siteSetups, add: () => this._add(), action: (entry) => this._onRowAction(entry) },
    }).mount(this.$('calSection'));
    this._view.flush();
    this._interval = IntervalPicker.mount(this.$('calSection').querySelector('[data-interval-slot]'), CalendarSourcesSection.DEFAULT_INTERVAL_MS, { id: 'ext-hub-calInterval' });
  }

  unbind() {
    this._view = null;
    this._interval = null;
    super.unbind();
  }

  setCallbackUrl(url) {
    this._callbackUrl = url || '';
    if (!this._view) return;
    this._view.state.form.callbackUrl = this._callbackUrl;
    this._view.flush();
  }

  async load() {
    if (!this._root) return;
    const { sources } = await this.call('listCalendarSources');
    this._sources = sources || [];
    if (!this._view) return;
    this._view.set({ count: String(this._sources.length), calendars: this._sources.map((s) => CalendarSourcesSection._row(s)) });
    this._view.flush();
  }

  static _field(label, controlHtml, { kinds = null, full = false } = {}) {
    const kindAttrs = kinds ? ` data-kind="${kinds.join(' ')}" ${CalendarSourcesSection._kindDisplay(kinds)}` : '';
    return `<div class="luma-field${full ? ' ext-form-grid-full' : ''}"${kindAttrs}>`
      + `<label class="luma-field-label">${HtmlEscaper.escape(label)}</label>${controlHtml}</div>`;
  }

  static _kindDisplay(kinds) {
    return `res-display="${kinds.map((kind) => `kind === '${kind}'`).join(' || ')}"`;
  }

  static _emptyForm(callbackUrl) {
    return {
      kind: 'ics', label: '', color: CalendarSourcesSection.DEFAULT_COLOR, url: '', sessionCalendar: '', authUser: '',
      clientId: '', clientSecret: '', tenant: CalendarSourcesSection.DEFAULT_TENANT, calendarId: '', callbackUrl,
    };
  }

  static _row(s) {
    const kind = (CalendarSourcesSection.KINDS.find((k) => k.value === s.kind) || { label: s.kind }).label;
    const needsConnect = !CalendarSourcesSection.NO_SIGN_IN_KINDS.includes(s.kind) && !s.connected;
    const badges = [HubSettingsTemplates.badge(kind)];
    if (s.config && s.config.account && s.config.account !== s.label) badges.push(HubSettingsTemplates.badge(s.config.account));
    if (s.eventCount != null) badges.push(HubSettingsTemplates.badge(`${s.eventCount} events`));
    const actions = needsConnect ? [HubSettingsTemplates.action('connect', 'Connect', s.id)] : [];
    actions.push(HubSettingsTemplates.action('sync', 'Sync now', s.id), HubSettingsTemplates.action('remove', 'Remove', s.id));
    return {
      key: s.id,
      kind: 'calendar',
      attrs: { 'data-id': s.id },
      dot: SourceStatus.dotClass(s),
      swatch: s.color || CalendarSourcesSection.DEFAULT_COLOR,
      name: s.label,
      badges,
      actions,
      lines: [HubSettingsTemplates.line('meta', needsConnect ? 'Not connected. Click Connect to sign in.' : SourceStatus.text(s))],
    };
  }

  async _onRowAction(entry) {
    const id = entry.target;
    if (entry.id === 'sync') return this.act(() => this.call('syncNow', { kind: 'calendar', sourceId: id }), 'Calendar synced.');
    if (entry.id === 'connect') return this._connect(id);
    if (entry.id === 'remove') {
      const ok = await Dialogs.confirm('Remove this calendar and its synced events?');
      if (ok) await this.act(() => this.call('removeCalendarSource', id), 'Calendar removed.');
    }
    return undefined;
  }

  _openSiteSetup(provider) {
    const site = CalendarSourcesSection.SITE_SETUPS.find((s) => s.value === provider);
    return this.act(async () => {
      await this.call('openCalendarSetup', provider);
      if (typeof window.closeSettings === 'function') window.closeSettings();
    }, CalendarSourcesSection.SITE_SETUP_NOTE(site ? site.label : provider));
  }

  async _connect(id) {
    try {
      await this.call('startOAuth', id);
      this._tab.notify('Finish signing in in the tab that opened; the calendar syncs once you are back here.', true);
    } catch (err) {
      this._tab.notify((err && err.message) || String(err), false);
    }
  }

  _readForm() {
    const form = this._view.state.form;
    const text = (name) => String(form[name] || '').trim();
    const base = { kind: form.kind, label: text('label'), color: form.color || CalendarSourcesSection.DEFAULT_COLOR, intervalMs: this._interval.get() };
    if (form.kind === 'ics') return { ...base, config: { url: text('url') } };
    if (form.kind === 'google-session') {
      const config = { calendar: text('sessionCalendar') };
      if (text('authUser') !== '') config.authUser = text('authUser');
      return { ...base, config };
    }
    const config = { clientId: text('clientId'), clientSecret: String(form.clientSecret || ''), calendarId: text('calendarId') };
    if (form.kind === 'microsoft') config.tenant = text('tenant') || CalendarSourcesSection.DEFAULT_TENANT;
    return { ...base, config };
  }

  static _validate(input) {
    if (!input.label) return 'Give the calendar a label.';
    if (input.kind === 'ics' && !/^https?:\/\//i.test(input.config.url || '')) return 'Enter the ICS feed URL (https://...).';
    if (input.kind === 'google-session' && !input.config.calendar) return 'Paste the calendar link or id.';
    if (!CalendarSourcesSection.NO_SIGN_IN_KINDS.includes(input.kind) && !input.config.clientId) return 'Enter the OAuth client id.';
    return null;
  }

  async _add() {
    const input = this._readForm();
    const problem = CalendarSourcesSection._validate(input);
    if (problem) {
      this._tab.notify(problem, false);
      return;
    }
    await this.act(async () => {
      const { source } = await this.call('addCalendarSource', input);
      this._clearForm();
      if (source && !CalendarSourcesSection.NO_SIGN_IN_KINDS.includes(source.kind)) await this._connect(source.id);
    }, 'Calendar added.');
  }

  _clearForm() {
    if (!this._view) return;
    for (const name of CalendarSourcesSection.CLEARED_FIELDS) this._view.state.form[name] = '';
    this._view.flush();
  }
}
