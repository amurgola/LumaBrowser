import ConversationJobsText from '../../../../core/llm-server/ui/js/chat/jobs/ConversationJobsText.js';

export default class LiteTaskLine {
  constructor({ view, api }) {
    this._view = view;
    this._api = api;
    this._conversationId = null;
    this._jobs = [];
  }

  async refresh(conversationId) {
    this._conversationId = conversationId || null;
    this._jobs = [];
    this.paint();
    if (!this._conversationId) return;
    const jobs = await LiteTaskLine._list(this._api, this._conversationId);
    if (this._conversationId !== conversationId) return;
    this._jobs = jobs;
    this.paint();
  }

  onEvent(ev, conversationId) {
    const payload = (ev && ev.payload) || {};
    if (conversationId) this._conversationId = conversationId;
    if (!payload.job || !payload.conversationId || payload.conversationId !== this._conversationId) return;
    this._jobs = this._jobs.filter((job) => job.id !== payload.job.id);
    if (ev.type === 'changed') this._jobs.push(payload.job);
    this.paint();
  }

  text() {
    if (!this._jobs.length) return '';
    const first = this._jobs[0];
    return [ConversationJobsText.count(this._jobs.length), first.title, ConversationJobsText.line(first, false)].filter(Boolean).join(' · ');
  }

  paint() {
    if (!this._view) return;
    this._view.set({ jobsText: this.text() });
    this._view.flush();
  }

  static async _list(api, conversationId) {
    if (!api.convJobs || typeof api.convJobs.list !== 'function') return [];
    try {
      const reply = await api.convJobs.list(conversationId);
      return (reply && Array.isArray(reply.jobs)) ? reply.jobs : [];
    } catch (_) {
      return [];
    }
  }
}
