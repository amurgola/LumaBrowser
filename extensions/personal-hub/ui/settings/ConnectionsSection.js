import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import UiParts from '../../../../core/llm-server/ui/js/templates/UiParts.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class ConnectionsSection extends HubSection {
  static PROVIDERS = [{ value: 'google', label: 'Google' }, { value: 'microsoft', label: 'Microsoft 365' }];
  static SIGN_IN_NOTE = 'Sign in in the new tab. It stays open in the background, and its calendars appear here once you are signed in.';
  static CHECKING = 'Checking your tabs.';
  static NONE = 'No persisted tabs of a known app yet. Use Add an account, or persist the tabs of the apps you use.';
  static DEFAULT_COLOR = '#2563eb';

  static MARKUP = HubSettingsTemplates.heading('Connections', { countVar: 'count', countId: 'connCount' })
    + '<div class="luma-field-help">The Hub reads through the tabs you keep signed in: persist a tab (right-click it, Persist tab) and it shows up here. Tick a signed-in account\'s calendars to add them to the agenda. You get an alert when a tab signs out.</div>'
    + '<div class="luma-list ext-mt-8" id="ext-hub-connList" res="connections" res-use="hubSourceRow" res-use-by="kind" res-empty="connEmpty" res-container></div>'
    + '<div class="ext-layout-inline ext-layout-inline--space-between ext-mt-8">'
    + '<div class="ext-layout-inline ext-layout-inline--gap-sm">'
    + '<span class="luma-field-help" style="margin-top:0;">Add an account:</span>'
    + ConnectionsSection.PROVIDERS.map((p) => HubSettingsTemplates.button(p.label, `signIn_${p.value}`).replace('<button ', `<button data-signin="${p.value}" `)).join('')
    + '</div>'
    + HubSettingsTemplates.button('Check now', 'check', { id: 'ext-hub-connCheck' })
    + '</div>';

  static ACCOUNT_LINE = '<div class="ext-mt-8" res-attr="{ \'data-account\': accountKey }">'
    + '<div class="luma-field-label" res-display="showEmail" res-prop="email"></div>'
    + '<div class="ext-checkbox-group" res-prop="calendars" res-use="connCalendar"></div></div>';

  static CALENDAR_TICK = '<label class="luma-check">'
    + '<input type="checkbox" res-prop="ticked" res-onchange="res.tick" res-attr="{ \'data-calendar\': calendarId }"> '
    + HubSettingsTemplates.SWATCH
    + ' <span res-prop="name"></span><span class="luma-muted" res-display="primary">(main)</span></label>';

  static TEMPLATES = {
    ...HubSettingsTemplates.TEMPLATES,
    'hubRowLine:account': ConnectionsSection.ACCOUNT_LINE,
    connCalendar: ConnectionsSection.CALENDAR_TICK,
    connEmpty: '<div class="luma-empty luma-empty--plain" res="emptyText"></div>',
  };

  constructor(tab) {
    super(tab);
    this._view = null;
  }

  html() {
    return HubSettingsTemplates.host('connSection');
  }

  bind(container) {
    super.bind(container);
    const signIns = Object.fromEntries(ConnectionsSection.PROVIDERS.map((p) => [`signIn_${p.value}`, () => this._openSignIn(p.value)]));
    this._view = new ResonantView({
      markup: ConnectionsSection.MARKUP,
      templates: ConnectionsSection.TEMPLATES,
      state: { count: '0', connections: [], emptyText: ConnectionsSection.CHECKING },
      handlers: {
        ...signIns,
        check: () => this.act(() => this.call('checkConnections'), 'Sign-ins checked.'),
        action: (entry) => this.act(() => this.call('showConnectionTab', entry.target)),
        tick: (calendar) => this._tick(calendar),
      },
    }).mount(this.$('connSection'));
  }

  unbind() {
    this._view = null;
    super.unbind();
  }

  async load() {
    if (!this._root) return;
    const { accounts } = await this.call('listAccountCalendars');
    const listed = await this.call('listConnections');
    const connections = listed.connections || [];
    if (!this._view) return;
    this._view.set({
      count: String(connections.length),
      emptyText: listed.checkedAt ? ConnectionsSection.NONE : ConnectionsSection.CHECKING,
      connections: connections.map((row) => ConnectionsSection._row(row, accounts || [])),
    });
    this._view.flush();
  }

  static dotClass(row) {
    if (row.needsAttention) return 'bad';
    if (row.status === 'ok') return 'ok';
    return 'warn';
  }

  static statusText(row) {
    if (row.status === 'ok') {
      const emails = (row.accounts || []).map((a) => a.email).filter(Boolean);
      return emails.length ? `Signed in as ${emails.join(', ')}` : 'Signed in';
    }
    if (row.status === 'signed_out') return `Signed out. ${row.detail || ''}`.trim();
    return row.detail || row.status;
  }

  static _row(row, accounts) {
    const badges = [HubSettingsTemplates.badge(row.appLabel)];
    if ((row.areas || []).includes('queue')) badges.push(HubSettingsTemplates.badge('Activity'));
    if (row.calendarsInUse) badges.push(HubSettingsTemplates.badge(`${row.calendarsInUse} calendar${row.calendarsInUse === 1 ? '' : 's'}`));
    const own = accounts.filter((a) => a.key === row.key && (a.calendars || []).length);
    return {
      key: row.key,
      kind: 'source',
      attrs: { 'data-key': row.key },
      dot: ConnectionsSection.dotClass(row),
      name: row.name || row.appLabel,
      badges,
      actions: row.tabId != null ? [HubSettingsTemplates.action('show', 'Open tab', row.key)] : [],
      lines: [HubSettingsTemplates.line('meta', ConnectionsSection.statusText(row))]
        .concat(own.map((account) => ConnectionsSection._accountLine(account, own.length > 1))),
    };
  }

  static _accountLine(account, showEmail) {
    const accountKey = ConnectionsSection.accountKey(account);
    return HubSettingsTemplates.line('account', account.email || '', {
      key: `account|${accountKey}`,
      accountKey,
      email: account.email || '',
      showEmail,
      calendars: account.calendars.map((calendar) => ({
        key: String(calendar.id),
        calendarId: String(calendar.id),
        name: calendar.name,
        primary: !!calendar.primary,
        swatch: calendar.color || ConnectionsSection.DEFAULT_COLOR,
        ticked: !!calendar.sourceId,
        input: ConnectionsSection._tickData(account, calendar),
      })),
    });
  }

  static accountKey(account) {
    return [account.provider, account.partition, account.authUser == null ? '' : account.authUser].join('|');
  }

  static _tickData(account, calendar) {
    return {
      provider: account.provider, partition: account.partition, authUser: account.authUser, email: account.email,
      calendarId: calendar.id, name: calendar.primary && account.email ? account.email : calendar.name, color: calendar.color,
    };
  }

  _tick(calendar) {
    const enabled = calendar.ticked;
    const input = calendar.input;
    return this.act(() => this.call('setAccountCalendar', { ...input, enabled }), enabled ? `${input.name} added; it syncs in a moment.` : `${input.name} removed.`);
  }

  _openSignIn(provider) {
    return this.act(() => this.call('openSignInTab', provider), ConnectionsSection.SIGN_IN_NOTE);
  }
}
