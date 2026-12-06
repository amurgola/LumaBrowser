const SignInPages = require('../connections/SignInPages');
const ClickUpSiteSetup = require('./ClickUpSiteSetup');
const HubSettingsOpener = require('./HubSettingsOpener');

class ClickUpWorkspaceSetup {
  static ID = 'personal-hub.clickup-workspace';
  static LABEL = 'Add this workspace to Hub';

  static SUMMARY = 'Imports the tasks assigned to you in this ClickUp workspace onto the Hub board, from the lists you pick, with the ClickUp token the Hub already has. No new token is created.';

  static USE_TOKEN = 'Use the ClickUp API token the Hub already has: a personal token works in every workspace of your account.';
  static KEEP_TAB = 'Keep this tab as a persisted tab, so it stays signed in and its notifications reach the Hub.';
  static OPEN_SETTINGS = 'Open Hub settings with this workspace\'s lists, where you pick the ones to import.';

  constructor({ accounts, tabs, settings }) {
    this._accounts = accounts;
    this._tabs = tabs;
    this._settings = settings;
  }

  offer() {
    return {
      id: ClickUpWorkspaceSetup.ID,
      label: ClickUpWorkspaceSetup.LABEL,
      hosts: ClickUpSiteSetup.HOSTS,
      isBound: (tab) => this.isBound(tab),
      plan: (tab) => this.plan(tab),
      run: (tab, options) => this.run(tab, options),
    };
  }

  async isBound(tab) {
    const teamId = ClickUpSiteSetup.teamIdOf(tab.url);
    if (!teamId || SignInPages.isSignIn(tab.url) || !this._accounts.connected()) return true;
    return this._accounts.covers(teamId);
  }

  plan(tab) {
    const steps = [ClickUpWorkspaceSetup.USE_TOKEN];
    if (!tab.persisted) steps.push(ClickUpWorkspaceSetup.KEEP_TAB);
    steps.push(ClickUpWorkspaceSetup.OPEN_SETTINGS);
    return { summary: ClickUpWorkspaceSetup.SUMMARY, steps, warnings: [] };
  }

  async run(tab, { progress = () => {} } = {}) {
    progress('Checking that the Hub\'s token can see this workspace');
    const { team } = await this._accounts.holdFor(ClickUpSiteSetup.teamIdOf(tab.url));
    const persisted = this._tabs.persist(tab.id);
    this._settings.open(HubSettingsOpener.TRACKER_FORM);
    return { message: ClickUpWorkspaceSetup._doneText(team, persisted) };
  }

  static _doneText(team, persisted) {
    const kept = persisted ? '' : ' This tab could not be kept as a persisted tab: right-click it and choose Persist tab.';
    return `Hub settings are open at Task trackers with the lists of ${team.name || 'this workspace'}: pick the ones to import and press "Add workspace".${kept}`;
  }
}

module.exports = ClickUpWorkspaceSetup;
