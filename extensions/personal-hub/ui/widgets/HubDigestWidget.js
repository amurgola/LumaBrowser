import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from './AssistantOffNote.js';
import DigestView from './DigestView.js';
import HubTaskDetail from './HubTaskDetail.js';
import HubWidgetBase from './HubWidgetBase.js';
import HubWidgetTemplates from './HubWidgetTemplates.js';

export default class HubDigestWidget extends HubWidgetBase {
  static REFRESH_EVENTS = ['assistant.DigestDelivered'];
  static OFF_TEXT = 'The assistant is off. Its quiet digests are written here once it is on.';

  static MARKUP = HubWidgetTemplates.head('Digest') + HubWidgetTemplates.ERROR_LINE
    + '<div class="hub-body" res-attr="{ hidden: off }"></div>'
    + '<div res-attr="{ hidden: !off }"><div res="offNotes" res-use="offNote"></div></div>';

  static mount(root, host) {
    return new HubDigestWidget(root, host).mount();
  }

  constructor(root, host) {
    super(root, host);
    this._detail = new HubTaskDetail(root, host);
    this._detachAssistant = () => {};
  }

  dispose() {
    this._detachAssistant();
    this._detail.close();
    super.dispose();
  }

  async open(entry) {
    if (entry.taskId) return this._detail.open(entry.taskId);
    if (!entry.threadId) return undefined;
    try {
      const opened = await this.host.call('openThread', entry.threadId);
      if (opened && opened.success === false) this._showError(opened.error || 'It could not be opened.');
    } catch (err) {
      this._showError(err);
    }
    if (this.view) await this.view.settled();
    return undefined;
  }

  _renderShell() {
    this._mountView({
      markup: HubDigestWidget.MARKUP,
      templates: { offNote: AssistantOffNote.TEMPLATE },
      state: { off: false, offNotes: [] },
      handlers: { openAssistantSettings: AssistantOffNote.opener(this.host, this.root.ownerDocument) },
    });
    this._view = new DigestView({ call: (name, args) => AssistantTier.call(this.host, name, args), open: (entry) => this.open(entry) });
    this._view.attach(this.root.querySelector('.hub-body'));
  }

  _subscribe() {
    if (typeof this.host.onEvent === 'function') {
      const wanted = new Set(HubDigestWidget.REFRESH_EVENTS);
      this._detach = this.host.onEvent((event) => {
        if (!event) return;
        if (wanted.has(event.type) || (this._data && this._data.off && AssistantTier.isAssistantEvent(event))) this._scheduleRefresh();
      });
    }
    this._detachAssistant = AssistantTier.onChanged(this.root.ownerDocument, () => this._scheduleRefresh(), this.host);
  }

  async _load() {
    if (await AssistantTier.isOn(this.host) === false) return { off: true };
    return { off: false, digests: await this._view.load() };
  }

  _paint() {
    const { off, digests } = this._data;
    this.view.set({ off, offNotes: off ? [{ key: 'off', offText: HubDigestWidget.OFF_TEXT }] : [] });
    if (!off) this._view.paint(digests);
  }

  async refresh() {
    await super.refresh();
    await this._view.settled();
  }
}
