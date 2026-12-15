import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';
import AssistantTier from '../AssistantTier.js';
import AssistantOffNote from '../widgets/AssistantOffNote.js';
import WidgetDom from '../widgets/WidgetDom.js';
import PeopleTemplates from './PeopleTemplates.js';

export default class ReplyPolicyView {
  static SETTINGS_PANE = 'assistant';
  static TITLE = 'Assistant replies';
  static OFF_TEXT = 'The assistant is off. What it may say to them for you, and whether they are a priority, are set here once it is on.';
  static NOTE = 'What the assistant may say to them for you. It stays silent until you choose.';
  static MODES = [
    { value: 'Silent', label: 'Silent (default)' },
    { value: 'AskForDetail', label: 'Ask them for detail' },
    { value: 'Acknowledge', label: 'Acknowledge' },
    { value: 'FullReply', label: 'Full reply' },
  ];
  static CHANNELS = { SameThread: 'Where they wrote', Email: 'Mail', Text: 'Text message' };
  static USE = [
    { value: 'allowed', label: 'Allowed' },
    { value: 'off', label: 'Not used' },
    { value: 'never', label: 'Never' },
  ];
  static PURPOSES = { Hold: 'Hold message', AskForDetail: 'Asked for detail', Acknowledge: 'Acknowledged', FullReply: 'Reply', Handoff: 'Hand-off', KnownIssue: 'Already known' };
  static UNSET = { mode: 'Silent', allowedChannels: ['SameThread'], neverChannels: [], personTold: false, toneNotes: '' };

  static MARKUP = PeopleTemplates.section({
    title: ReplyPolicyView.TITLE,
    note: ReplyPolicyView.NOTE,
    attrs: 'res-attr="{ hidden: !shown }"',
    body: '<div class="hub-pp-replies" res="lines" res-use="replyLine" res-use-by="kind" res-container '
      + 'res-attr="{ \'data-replies\': contactId }"></div>',
  });

  static LINES = {
    replyLine: AssistantOffNote.TEMPLATE,
    'replyLine:switch': '<div class="hub-pp-line" data-replies-off=""><span class="hub-pp-grow">Replies are off: the assistant writes to nobody.</span>'
      + '<button type="button" class="hub-pp-link hub-pp-settings" title="Replies are turned on in the assistant\'s settings" '
      + `res-onclick="res.openAssistantSettings">${AssistantOffNote.ACTION}</button></div>`,
    'replyLine:mode': '<div class="hub-pp-line" data-line="mode"><span class="hub-pp-grow">May say</span>'
      + '<select class="hub-pp-select" aria-label="What the assistant may say" data-mode="" res-prop="value" res-options="options" '
      + `res-onchange="res.saveMode"></select>${PeopleTemplates.ERRORS}</div>`,
    'replyLine:told': '<div class="hub-pp-line" data-line="told"><label class="hub-pp-check hub-pp-grow">'
      + '<input type="checkbox" data-told="" res-prop="told" res-onchange="res.saveTold">I have told them the assistant may write</label>'
      + `<span class="hub-pp-note" res-prop="toldNote"></span>${PeopleTemplates.ERRORS}</div>`,
    'replyLine:channel': '<div class="hub-pp-line" res-attr="{ \'data-channel\': channel, \'data-line\': key }">'
      + `${PeopleTemplates.IDENTITY}<select class="hub-pp-select" data-use="" res-prop="value" res-options="options" `
      + `res-attr="{ 'aria-label': ariaLabel }" res-onchange="res.saveChannel"></select>${PeopleTemplates.ERRORS}</div>`,
    'replyLine:tone': '<label class="hub-pp-line" data-line="tone"><span>Tone notes</span>'
      + '<input class="hub-pp-input" style="flex:1" placeholder="For example, keep it short" aria-label="Tone notes" res-prop="value" '
      + `res-onchange="res.saveTone">${PeopleTemplates.ERRORS}</label>`,
    'replyLine:sentHead': PeopleTemplates.GROUP,
    'replyLine:sentNone': '<div class="hub-pp-note" data-sent-none="">Nothing sent to them yet.</div>',
    'replyLine:sent': `<div class="hub-pp-line" res-attr="{ 'data-sent': id }">${PeopleTemplates.IDENTITY}</div>`,
  };

  constructor(page) {
    this._page = page;
    this._contactId = null;
    this._policy = null;
    this._view = new ResonantView({
      markup: ReplyPolicyView.MARKUP,
      templates: { ...ReplyPolicyView.LINES, ...PeopleTemplates.ERROR_TEMPLATES },
      state: { shown: false, contactId: '', lines: [] },
      handlers: {
        openAssistantSettings: () => this._openSettings(),
        saveMode: (line) => this._save({ mode: line.value }, line.key),
        saveTold: (line) => this._save({ personTold: line.told }, line.key),
        saveChannel: (line) => this._save(this._channelPatch(line.channel, line.value), line.key),
        saveTone: (line) => this._save({ toneNotes: String(line.value || '').trim() }, line.key),
      },
    });
  }

  mount(host) {
    this._view.mount(host);
    return this;
  }

  show(contactId) {
    if (contactId !== this._contactId) this._view.set({ shown: false, lines: [], contactId });
    this._contactId = contactId;
    return this._load();
  }

  async _load() {
    const contactId = this._contactId;
    let page = null;
    try { page = await this._call('personPage', contactId); } catch (_) { page = null; }
    if (contactId !== this._contactId) return;
    if (!page || !Array.isArray(page.channels)) {
      await this._withoutReplies();
      return;
    }
    this._policy = { contactId, ...ReplyPolicyView.UNSET, ...(page.policy || {}) };
    this._view.set({ shown: true, lines: this._lines(page) });
  }

  async _withoutReplies() {
    if (await AssistantTier.isOn(this._door()) !== false) {
      this._view.set({ shown: false, lines: [] });
      return;
    }
    this._view.set({ shown: true, lines: [{ key: 'off', kind: 'off', offText: ReplyPolicyView.OFF_TEXT }] });
  }

  _call(method, ...args) {
    return AssistantTier.call(this._door(), `ReplyService.${method}`, args);
  }

  _door() {
    return { call: (...args) => this._page.call(...args) };
  }

  _openSettings() {
    if (typeof this._page.openSettings === 'function') this._page.openSettings(ReplyPolicyView.SETTINGS_PANE);
  }

  _lines(page) {
    const policy = this._policy;
    return [
      ...(page.repliesEnabled ? [] : [{ key: 'switch', kind: 'switch' }]),
      { key: 'mode', kind: 'mode', value: policy.mode, options: ReplyPolicyView.MODES, errors: [] },
      { key: 'told', kind: 'told', told: !!policy.personTold, toldNote: policy.personTold ? '' : 'Nothing is sent before you have told them yourself.', errors: [] },
      ...page.channels.map((offer) => this._channelLine(offer)),
      { key: 'tone', kind: 'tone', value: policy.toneNotes || '', errors: [] },
      ...ReplyPolicyView._sentLines(page.sent || []),
    ];
  }

  _channelLine(offer) {
    const policy = this._policy;
    const label = ReplyPolicyView.CHANNELS[offer.channel] || offer.channel;
    const use = policy.neverChannels.includes(offer.channel) ? 'never' : policy.allowedChannels.includes(offer.channel) ? 'allowed' : 'off';
    return {
      key: `channel:${offer.channel}`, kind: 'channel', channel: offer.channel, handle: label, meta: offer.via || '',
      ariaLabel: `${label}: may the assistant use it`, value: use, options: ReplyPolicyView.USE, errors: [],
    };
  }

  _channelPatch(channel, value) {
    const allowed = this._policy.allowedChannels.filter((other) => other !== channel);
    const never = this._policy.neverChannels.filter((other) => other !== channel);
    if (value === 'allowed') allowed.push(channel);
    if (value === 'never') never.push(channel);
    return { allowedChannels: allowed, neverChannels: never };
  }

  static _sentLines(sent) {
    const head = { key: 'sentHead', kind: 'sentHead', text: 'Sent to them' };
    if (!sent.length) return [head, { key: 'sentNone', kind: 'sentNone' }];
    return [head, ...sent.map((reply) => ({
      key: `sent:${reply.id}`, kind: 'sent', id: reply.id, handle: ReplyPolicyView._sentTitle(reply),
      meta: reply.status === 'Failed' ? `Not sent: ${reply.error}` : reply.text, metaTitle: reply.text,
    }))];
  }

  async _save(patch, lineKey) {
    try {
      await this._call('savePolicy', { ...this._policy, ...patch });
    } catch (err) {
      await this._load();
      const line = this._view.state.lines.find((candidate) => candidate.key === lineKey);
      if (line) line.errors = PeopleTemplates.error(err);
      return;
    }
    await this._page.act(() => null, 'Saved.');
  }

  static _sentTitle(reply) {
    const purpose = ReplyPolicyView.PURPOSES[reply.purpose] || reply.purpose;
    const channel = (ReplyPolicyView.CHANNELS[reply.channel] || reply.channel).toLowerCase();
    return `${purpose}, ${channel}, ${WidgetDom.relativeTime(reply.sentAt)}`;
  }
}
