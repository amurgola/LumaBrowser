const SignInPages = require('../connections/SignInPages');
const HubSettingsOpener = require('./HubSettingsOpener');
const ClickUpTokenReader = require('./ClickUpTokenReader');

class ClickUpSiteSetup {
  static ID = 'personal-hub.clickup';
  static HOSTS = ['app.clickup.com'];
  static SAVE_TOOL = 'save_clickup_token';

  static SUMMARY = 'Imports the ClickUp tasks assigned to you onto the Hub board, from the lists you pick, and brings this tab\'s notifications into the activity feed.';

  static TOKEN_NAME = 'LumaBrowser Hub';

  static STEPS = [
    'Open your ClickUp settings in this tab and go to Apps, where your API tokens are.',
    `Create a new API token there, named "${ClickUpSiteSetup.TOKEN_NAME}", that does not expire. ClickUp asks you to sign in again before it creates it: that part is yours.`,
    'Save the new token in the Hub. It is stored encrypted on this computer.',
    'Keep this tab as a persisted tab, so it stays signed in and its notifications reach the Hub.',
    'Open Hub settings, where you pick the lists to import.',
  ];

  static WARNINGS = [
    'This adds a personal API token to your ClickUp account. A token acts as you: the Hub uses it to read your tasks and to post what you do on the board (status changes and comments). Your other tokens keep working, and you can delete this one in ClickUp under Settings > Apps at any time.',
  ];

  static WITHHELD_TOOLS = ['get_source', 'screenshot', 'extract_data', 'collect_list', 'get_element'];

  static INSTRUCTIONS = [
    'How to do the steps on ClickUp:',
    '- The tokens are under the account menu (your avatar) > Settings > Apps, in a section named "API tokens". The address is usually https://app.clickup.com/<workspace id>/settings/apps; the workspace id is the first number in the tab\'s current address.',
    '- Tokens already in the list are masked (pk_1234...ABCD) and cannot be read: do not try to copy or reveal one, and never delete or change one.',
    `- Press "Create token". In the dialog that opens, type "${ClickUpSiteSetup.TOKEN_NAME}" as the description, leave Expiration on "Never", and press the dialog\'s own "Create token" button.`,
    '- ClickUp then asks the user to sign in again. Never type a password or code. Call ask_user_takeover and say: "ClickUp asks you to sign in again before it creates the token. Sign in, and when ClickUp shows the new token with its copy button press the button here. If you would rather create the token yourself, paste it into the box."',
    '- When the user answers that they are there, look at the page (observe_page). If the create dialog is waiting again, press its "Create token" button once more.',
    '- ClickUp shows the new token once, hidden, with a "Copy to clipboard" button. As soon as that is on screen, call save_clickup_token: the first call finds a token the user already copied, and otherwise starts listening to the copy button. When it says no token is visible, click "Copy to clipboard" and call save_clickup_token again.',
    '- If it still finds none, call ask_user_takeover and ask the user to press "Copy to clipboard" and paste the token into the box. Do not create a second token, and do not close the dialog that shows the new token before it is saved.',
    '- An older ClickUp account shows one "API Token" with Copy and Regenerate buttons instead of a list. There, call save_clickup_token straight away (after Copy if it asks), press Generate only when there is no token at all, and never press Regenerate.',
    '- save_clickup_token does steps 3 to 5 itself: it reads the token from the page, saves it, persists the tab and opens Hub settings. Never read, type or repeat a token yourself.',
    '- After it succeeds, stop using the page tools and give your closing sentence.',
  ].join('\n');

  static NO_TOKEN = 'No new API token was found yet. ClickUp hands a new token over only through its "Copy to clipboard" button, right after the token is created: click that button now, then call this tool again. Tokens shown masked in the list cannot be used.';
  static NOT_A_TOKEN = 'That does not look like a ClickUp API token. It starts with pk_ and is shown once, right after you create it.';
  static INPUT_LABEL = 'Created the token yourself? Paste it here.';

  constructor({ accounts, reader, tabs, settings }) {
    this._accounts = accounts;
    this._reader = reader;
    this._tabs = tabs;
    this._settings = settings;
  }

  offer() {
    return {
      id: ClickUpSiteSetup.ID,
      label: 'Enable sync to Hub',
      hosts: ClickUpSiteSetup.HOSTS,
      isBound: (tab) => this.isBound(tab),
      plan: () => ({ summary: ClickUpSiteSetup.SUMMARY, steps: ClickUpSiteSetup.STEPS, warnings: ClickUpSiteSetup.WARNINGS }),
      agent: (tab) => this.agent(tab),
    };
  }

  isBound(tab) {
    return SignInPages.isSignIn(tab.url) || this._accounts.connected();
  }

  agent(tab) {
    return {
      instructions: ClickUpSiteSetup.INSTRUCTIONS,
      withhold: ClickUpSiteSetup.WITHHELD_TOOLS,
      input: { label: ClickUpSiteSetup.INPUT_LABEL, placeholder: 'pk_...', handler: (text) => this.savePasted(tab, text) },
      tools: [{
        name: ClickUpSiteSetup.SAVE_TOOL,
        description: 'Takes the newly created ClickUp API token (shown on the page, or handed over by the page\'s "Copy to clipboard" button), saves it in the Hub, persists the tab and opens Hub settings. Takes no arguments. Call it once the new token is on screen, and again after clicking the copy button if it found none.',
        inputSchema: { type: 'object', properties: {} },
        activity: 'Saving the token in the Hub',
        handler: () => this.saveToken(tab),
      }],
    };
  }

  async saveToken(tab) {
    const token = await this._reader.read(tab.id);
    if (!token) return { success: false, error: ClickUpSiteSetup.NO_TOKEN };
    const saved = await this._save(tab, token);
    return saved.success ? { success: true, message: ClickUpSiteSetup._toldToModel(saved) } : saved;
  }

  async savePasted(tab, text) {
    const token = ClickUpTokenReader.find(text);
    if (!token) return { success: false, error: ClickUpSiteSetup.NOT_A_TOKEN };
    const saved = await this._save(tab, token);
    return saved.success ? { success: true, message: ClickUpSiteSetup._toldToUser(saved) } : saved;
  }

  async _save(tab, token) {
    let held;
    try {
      held = await this._accounts.hold(token, { teamId: ClickUpSiteSetup.teamIdOf(tab.url) });
    } catch (err) {
      return { success: false, error: `ClickUp refused the token: ${(err && err.message) || err}` };
    }
    const persisted = this._tabs.persist(tab.id);
    this._settings.open(HubSettingsOpener.TRACKER_FORM);
    return { success: true, who: held.user.username || held.user.email || 'this account', updated: held.updated, persisted };
  }

  static _toldToModel({ who, updated, persisted }) {
    const kept = persisted ? 'The tab is persisted' : 'The tab could not be kept as a persisted tab (tell the user to right-click it and choose Persist tab)';
    return `The token of ${who} is saved in the Hub.${ClickUpSiteSetup._rekeyed(updated)} ${kept} and Hub settings are open at Task trackers. `
      + 'Do not use the page tools again. Tell the user to pick the lists to import and press "Add workspace".';
  }

  static _toldToUser({ who, updated, persisted }) {
    const kept = persisted ? '' : ' This tab could not be kept as a persisted tab: right-click it and choose Persist tab.';
    return `The token of ${who} is saved in the Hub.${ClickUpSiteSetup._rekeyed(updated)}${kept} Hub settings are open at Task trackers: pick the lists to import and press "Add workspace".`;
  }

  static _rekeyed(updated) {
    return updated ? ` ${updated} tracker${updated === 1 ? '' : 's'} already in the Hub now use it.` : '';
  }

  static teamIdOf(url) {
    try {
      const match = /^\/(\d+)(?:\/|$)/.exec(new URL(String(url)).pathname);
      return match ? match[1] : '';
    } catch (_) {
      return '';
    }
  }
}

module.exports = ClickUpSiteSetup;
