import AssistantTier from '../AssistantTier.js';
import AssistantSection from './AssistantSection.js';
import HubSection from './HubSection.js';
import HubSettingsTemplates from './HubSettingsTemplates.js';

export default class AssistantSettingsGroup extends HubSection {
  static HOST_ID = 'asGroup';
  static MORE_ID = 'asMore';

  constructor(tab, { more = [], player = null } = {}) {
    super(tab);
    this._assistant = new AssistantSection(tab, { ...(player ? { player } : {}), onSaved: () => this._saved() });
    this._more = more.map((Section) => new Section(tab));
  }

  html() {
    return HubSettingsTemplates.host(AssistantSettingsGroup.HOST_ID);
  }

  bind(container) {
    super.bind(container);
    this._mountView(AssistantSettingsGroup.HOST_ID, { markup: this._markup(), state: { on: false } });
    for (const section of this._sections()) section.bind(container);
  }

  unbind() {
    for (const section of this._sections()) section.unbind();
    super.unbind();
  }

  async load() {
    if (!this._view) return;
    try {
      await this._assistant.load();
    } catch (err) {
      this._assistant.showProblem(`The assistant's settings could not be read: ${(err && err.message) || err}`);
    }
    await this._showMore();
  }


  _markup() {
    return `${this._assistant.html()}
    <div id="ext-hub-${AssistantSettingsGroup.MORE_ID}" res-attr="{ hidden: !on }">${this._more.map((section) => `
      <hr class="ext-divider">
      ${section.html()}`).join('')}
    </div>`;
  }

  _sections() {
    return [this._assistant, ...this._more];
  }

  async _showMore() {
    const on = this._assistant.isOn();
    this._view.set({ on }).flush();
    if (!on) return;
    await Promise.all(this._more.map((section) => section.load().catch((err) => this._tab.notify((err && err.message) || String(err), false))));
  }

  async _saved() {
    await this._showMore();
    AssistantTier.announce(this._root && this._root.ownerDocument);
  }
}
