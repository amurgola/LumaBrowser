const SignInPages = require('../connections/SignInPages');
const MicrosoftAccounts = require('../connections/MicrosoftAccounts');
const OutlookCalendarPages = require('../connections/OutlookCalendarPages');
const HubSettingsOpener = require('./HubSettingsOpener');

class SessionSiteSetup {
  static PROVIDERS = {
    google: {
      id: 'personal-hub.google',
      name: 'Google',
      hosts: ['mail.google.com'],
      sessionHosts: ['mail.google.com', 'calendar.google.com'],
      feed: 'Gmail notifications reach the activity feed',
    },
    microsoft: {
      id: 'personal-hub.microsoft',
      name: 'Microsoft 365',
      hosts: MicrosoftAccounts.HOSTS,
      leaves: (url) => OutlookCalendarPages.isCalendar(url),
      feed: 'Outlook and Teams notifications reach the activity feed',
    },
  };

  static NOT_PERSISTED = 'This tab could not be kept as a persisted tab.';
  static DONE = 'This tab is now persisted. Hub settings are open at Connections: tick the calendars to show once the account is listed.';

  constructor({ provider, tabs, monitor, settings }) {
    this._provider = SessionSiteSetup.PROVIDERS[provider];
    if (!this._provider) throw new Error(`SessionSiteSetup: unknown provider "${provider}"`);
    this._tabs = tabs;
    this._monitor = monitor;
    this._settings = settings;
  }

  offer() {
    return {
      id: this._provider.id,
      label: 'Enable sync to Hub',
      hosts: this._provider.hosts,
      isBound: (tab) => this.isBound(tab),
      plan: (tab) => this.plan(tab),
      run: (tab) => this.run(tab),
    };
  }

  isBound(tab) {
    return SignInPages.isSignIn(tab.url) || this._leaves(tab) || this.isKept(tab);
  }

  isKept(tab) {
    if (tab.persisted) return true;
    return this._tabs.persisted().some((kept) => kept.partition === tab.partition && this._covers(kept.host));
  }

  plan(tab) {
    if (this._leaves(tab)) return null;
    const name = this._provider.name;
    return {
      summary: `Keeps this ${name} account signed in for the Hub: ${this._provider.feed}, and its calendars can be shown on the agenda.`,
      steps: [
        'Keep this tab as a persisted tab: it stays signed in, in the background, and comes back after a restart.',
        `Read which ${name} account is signed in here and which calendars it has.`,
        'Open Hub settings, where you tick the calendars to show.',
      ],
      warnings: [],
    };
  }

  async run(tab) {
    if (!this._tabs.persist(tab.id)) throw new Error(SessionSiteSetup.NOT_PERSISTED);
    Promise.resolve(this._monitor.check()).catch(() => {});
    this._settings.open(HubSettingsOpener.CONNECTIONS);
    return { message: SessionSiteSetup.DONE };
  }

  _leaves(tab) {
    return !!(tab && this._provider.leaves && this._provider.leaves(tab.url));
  }

  _covers(host) {
    const name = String(host || '').toLowerCase();
    return (this._provider.sessionHosts || this._provider.hosts).some((suffix) => name === suffix || name.endsWith(`.${suffix}`));
  }
}

module.exports = SessionSiteSetup;
