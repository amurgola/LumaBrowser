const SignInPages = require('../connections/SignInPages');
const OutlookCalendarPages = require('../connections/OutlookCalendarPages');
const GoogleCalendarId = require('../calendar/GoogleCalendarId');
const GoogleSessionCalendarProvider = require('../calendar/providers/GoogleSessionCalendarProvider');
const SessionSiteSetup = require('./SessionSiteSetup');
const HubSettingsOpener = require('./HubSettingsOpener');

class CalendarSiteSetup {
  static PROVIDERS = {
    google: {
      id: 'personal-hub.google-calendar',
      name: 'Google Calendar',
      account: 'google',
      accountName: 'Google',
      hosts: ['calendar.google.com'],
      startUrl: 'https://calendar.google.com/calendar/r',
      slotOf: (url) => CalendarSiteSetup.googleSlotOf(url),
      calendarIdOf: (source) => CalendarSiteSetup.googleCalendarIdOf(source),
    },
    microsoft: {
      id: 'personal-hub.microsoft-calendar',
      name: 'Outlook calendar',
      account: 'microsoft',
      accountName: 'Microsoft 365',
      hosts: OutlookCalendarPages.HOSTS,
      startUrl: 'https://outlook.office.com/calendar/',
      slotOf: (url) => CalendarSiteSetup.microsoftSlotOf(url),
      calendarIdOf: (source) => CalendarSiteSetup.microsoftCalendarIdOf(source),
    },
  };
  static MICROSOFT_KINDS = ['microsoft-session', 'microsoft'];

  static LABEL = 'Show calendar in Hub';
  static CHECK_TIMEOUT_MS = 45000;
  static TIMED_OUT = Symbol('timed out');
  static STOPPED = 'Stopped.';
  static GOOGLE_PUBLISHED = /^\/calendar\/(?:u\/[^/]+\/)?(?:embed|htmlembed|ical)(?:\/|$)/i;

  constructor({ provider, session, tabs, monitor, accounts, calendar, settings, timeoutMs = CalendarSiteSetup.CHECK_TIMEOUT_MS }) {
    this._provider = CalendarSiteSetup.PROVIDERS[provider];
    if (!this._provider) throw new Error(`CalendarSiteSetup: unknown provider "${provider}"`);
    this._session = session;
    this._tabs = tabs;
    this._monitor = monitor;
    this._accounts = accounts;
    this._calendar = calendar;
    this._settings = settings;
    this._timeoutMs = timeoutMs;
  }

  offer() {
    return {
      id: this._provider.id,
      label: CalendarSiteSetup.LABEL,
      hosts: this._provider.hosts,
      isBound: (tab) => this.isBound(tab),
      plan: (tab) => this.plan(tab),
      run: (tab, options) => this.run(tab, options),
    };
  }

  isBound(tab) {
    const slot = this._provider.slotOf(tab.url);
    if (!slot || SignInPages.isSignIn(tab.url)) return true;
    if (!this._session.isKept(tab)) return false;
    const which = this._which(tab, slot);
    if (this._accounts.hasSource(which)) return true;
    const account = this._accounts.find(which);
    return !!account && !!this._shownCalendar(account);
  }

  plan(tab) {
    const slot = this._provider.slotOf(tab.url);
    if (!slot) return null;
    const { name, accountName } = this._provider;
    const steps = [];
    if (!this._session.isKept(tab)) steps.push('Keep this tab as a persisted tab: it stays signed in, in the background, and comes back after a restart.');
    steps.push(
      `Read which ${accountName} account is signed in here and which calendars it has.`,
      'Put its main calendar on the Hub agenda and read its events, unless one of its calendars is there already.',
      'Open Hub settings at this account\'s calendars, where you tick any others to show.',
    );
    return {
      summary: `Shows ${CalendarSiteSetup._whose(slot)} ${name} on the Hub agenda, read through this tab's sign-in: no app to register and no link to paste.`,
      steps,
      warnings: [],
    };
  }

  async run(tab, { progress = () => {}, signal = null } = {}) {
    const slot = this._provider.slotOf(tab.url);
    if (!slot) throw new Error(`This page shows no ${this._provider.name} of an account.`);
    this._keep(tab, progress);
    const account = await this._readAccount(tab, slot, progress, signal);
    const shown = await this._showFirstCalendar(account, progress, signal);
    this._settings.open(HubSettingsOpener.accountCalendars(account));
    return { message: CalendarSiteSetup._doneText(account, shown) };
  }

  async openSite() {
    const open = this._tabs.findOpen(this._provider.hosts, (url) => !!this._provider.slotOf(url));
    if (open == null) return this._tabs.open(this._provider.startUrl);
    const shown = this._tabs.show(open);
    return shown && shown.success === false ? shown : { success: true, tabId: open };
  }


  _keep(tab, progress) {
    if (this._session.isKept(tab)) return;
    progress('Keeping this tab signed in');
    if (!this._tabs.persist(tab.id)) throw new Error(SessionSiteSetup.NOT_PERSISTED);
  }

  async _readAccount(tab, slot, progress, signal) {
    const { accountName } = this._provider;
    progress(`Reading which ${accountName} account is signed in here`);
    const checked = await CalendarSiteSetup._within(this._monitor.check(), this._timeoutMs);
    CalendarSiteSetup._throwIfStopped(signal);
    if (checked === CalendarSiteSetup.TIMED_OUT) {
      this._settings.open(HubSettingsOpener.CONNECTIONS);
      throw new Error(`The ${accountName} account check is taking longer than usual. Hub settings are open at Connections: the account and its calendars appear there when it finishes.`);
    }
    this._throwUnlessSignedIn(tab);
    const account = this._accounts.find(this._which(tab, slot));
    if (!account) throw new Error(`No ${accountName} account is signed in as ${CalendarSiteSetup._slotText(slot)} in this tab. Open your own calendar here, then press Start again.`);
    if (!(account.calendars || []).length) throw new Error(`${account.email || `This ${accountName} account`} has no calendars to show.`);
    return account;
  }

  _throwUnlessSignedIn(tab) {
    const { accountName } = this._provider;
    const row = (this._monitor.list().connections || []).find((r) => r.provider === this._provider.account && r.partition === tab.partition);
    if (!row) throw new Error(`The ${accountName} account of this tab could not be read. Reload the tab, then press Start again.`);
    if (row.status === 'signed_out') throw new Error(`${accountName} reports no account signed in in this tab. Sign in here, then press Start again.`);
    if (row.status !== 'ok') throw new Error(`The ${accountName} account of this tab could not be read: ${row.detail || row.status}`);
  }

  async _showFirstCalendar(account, progress, signal) {
    const already = this._shownCalendar(account);
    if (already) return { calendar: already, added: false };
    const calendar = account.calendars.find((c) => c.primary) || account.calendars[0];
    const label = CalendarSiteSetup.labelOf(account, calendar);
    progress(`Adding ${label} to the agenda`);
    const accounts = await this._accounts.set({
      provider: account.provider, partition: account.partition, authUser: account.authUser, email: account.email,
      calendarId: calendar.id, name: label, color: calendar.color, enabled: true,
    });
    CalendarSiteSetup._throwIfStopped(signal);
    const sourceId = CalendarSiteSetup._sourceIdOf(accounts, account, calendar.id);
    progress(`Reading the events of ${label}`);
    const sync = sourceId ? await this._calendar.syncSource(sourceId) : null;
    return { calendar: { ...calendar, sourceId }, added: true, sync };
  }

  _shownCalendar(account) {
    const synced = account.calendars.find((c) => c.sourceId);
    if (synced) return synced;
    const ids = new Set(this._calendar.listSources().map((source) => this._provider.calendarIdOf(source)).filter(Boolean));
    return account.calendars.find((c) => ids.has(c.id)) || null;
  }

  _which(tab, slot) {
    return { provider: this._provider.account, partition: tab.partition, slot };
  }


  static labelOf(account, calendar) {
    return calendar.primary && account.email ? account.email : (calendar.name || calendar.id);
  }

  static _doneText(account, { calendar, added, sync }) {
    const label = CalendarSiteSetup.labelOf(account, calendar);
    const where = `Hub settings are open at the calendars of ${account.email || 'this account'}: tick any others to show.`;
    if (!added) return `${label} was already on the agenda. ${where}`;
    if (sync && sync.status === 'error') return `${label} is on the agenda, but its events could not be read yet (${sync.error}). ${where}`;
    const count = sync && Number.isFinite(sync.count) ? ` with ${sync.count} event${sync.count === 1 ? '' : 's'}` : '';
    return `${label} is on the agenda${count}. ${where}`;
  }

  static _whose(slot) {
    if (slot.email) return `${slot.email}'s`;
    if (slot.authUser) return `Google account ${slot.authUser + 1}'s`;
    return 'this account\'s';
  }

  static _slotText(slot) {
    if (slot.email) return slot.email;
    if (slot.authUser != null) return `account ${slot.authUser + 1}`;
    return 'its account';
  }

  static _sourceIdOf(accounts, account, calendarId) {
    const fresh = (accounts || []).find((a) => a.key === account.key && a.email === account.email && a.authUser === account.authUser);
    const calendar = fresh && fresh.calendars.find((c) => c.id === calendarId);
    return calendar ? calendar.sourceId : null;
  }

  static _within(promise, ms) {
    let timer;
    const late = new Promise((resolve) => { timer = setTimeout(() => resolve(CalendarSiteSetup.TIMED_OUT), ms); });
    return Promise.race([Promise.resolve(promise), late]).finally(() => clearTimeout(timer));
  }

  static _throwIfStopped(signal) {
    if (signal && signal.aborted) throw new Error(CalendarSiteSetup.STOPPED);
  }

  static googleSlotOf(url) {
    let parsed;
    try { parsed = new URL(String(url || '')); } catch (_) { return null; }
    if (CalendarSiteSetup.GOOGLE_PUBLISHED.test(parsed.pathname)) return null;
    const match = /^\/calendar\/u\/([^/]+)/i.exec(parsed.pathname);
    const which = match ? decodeURIComponent(match[1]) : (parsed.searchParams.get('authuser') || '');
    if (/^\d+$/.test(which)) return { authUser: Number(which) };
    if (which.includes('@')) return { email: which };
    return { authUser: 0 };
  }

  static googleCalendarIdOf(source) {
    const config = (source && source.config) || {};
    return GoogleSessionCalendarProvider.calendarIdOf(config) || GoogleCalendarId.fromInput(config.url) || null;
  }

  static microsoftSlotOf(url) {
    return OutlookCalendarPages.isAccountCalendar(url) ? {} : null;
  }

  static microsoftCalendarIdOf(source) {
    const config = (source && source.config) || {};
    return CalendarSiteSetup.MICROSOFT_KINDS.includes(source && source.kind) ? config.calendarId || null : null;
  }
}

module.exports = CalendarSiteSetup;
