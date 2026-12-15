import ChatIcons from '../ChatIcons.js';
import ComposerStrip from '../composer/ComposerStrip.js';
import ConversationJobsText from './ConversationJobsText.js';
import ResonantView from '../../resonant/ResonantView.js';

export default class ConversationJobsStrip extends ComposerStrip {
  static ORDER = 10;

  static MARKUP = '<div class="cm-jobs-head">'
    + '<button class="cm-plan-toggle" type="button" data-jobs-toggle res-onclick="res.toggle" '
    + 'res-attr="{ \'aria-expanded\': jobsFolded ? \'false\' : \'true\', title: jobsFolded ? \'Show the tasks\' : \'Hide the tasks\' }">'
    + ChatIcons.chevron + '</button>'
    + '<span class="cm-jobs-count" res="jobsCount"></span>'
    + '<span class="cm-jobs-now" res="jobsNow"></span>'
    + '<span style="display:contents" res="jobsReady" res-use="jobsReadyButton" res-container></span>'
    + '</div>'
    + '<div class="cm-jobs-list" res-display="!jobsFolded" res="jobRows" res-use="jobRow" res-container></div>';

  static READY = '<button class="cm-jobs-ready" type="button" title="Show it in the conversation" res-prop="text" '
    + 'res-onclick="res.reveal" res-attr="{ \'data-jobs-ready\': item.messageId }"></button>';

  static JOB = '<div class="cm-job">'
    + '<div class="cm-job-head"><span class="cm-job-dot"></span>'
    + '<span class="cm-job-title" res-prop="title"></span>'
    + '<span class="cm-job-detail" res-prop="line"></span>'
    + '<button class="cm-job-cancel" res-onclick="res.cancel" '
    + 'res-attr="{ style: cancellable ? null : \'display:none\', disabled: stopping, \'data-job-cancel\': cancellable ? id : null }">Cancel</button>'
    + '</div>'
    + '<div class="cm-job-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" '
    + 'res-attr="{ style: percent === null ? \'display:none\' : null, \'aria-valuenow\': percent }">'
    + '<div class="cm-job-bar-fill" res-attr="{ style: \'width:\' + (percent || 0) + \'%\' }"></div></div>'
    + '</div>';

  constructor(ctx) {
    super(ctx, 'cm-job-strip', ConversationJobsStrip.ORDER);
    this._jobs = [];
    this._stopping = new Set();
    this._ready = null;
    this._collapsed = false;
  }

  reset() {
    this._jobs = [];
    this._stopping.clear();
    this._ready = null;
    this.unmount();
  }

  async refresh() {
    const { api, state } = this._ctx;
    const conversationId = state.activeId;
    const jobs = await ConversationJobsStrip._list(api, conversationId);
    if (state.activeId !== conversationId) return;
    this._jobs = jobs;
    this.paint();
  }

  onEvent(ev) {
    const payload = (ev && ev.payload) || {};
    if (!payload.conversationId || payload.conversationId !== this._ctx.state.activeId) return;
    if (ev.type === 'posted') { this._ctx.conversation.showPosted().catch(() => {}); return; }
    if (ev.type === 'shown') { this._noteReady(payload); return; }
    if (!payload.job) return;
    this._jobs = this._jobs.filter((job) => job.id !== payload.job.id);
    if (ev.type === 'changed') this._jobs.push(payload.job);
    else this._stopping.delete(payload.job.id);
    if (!this._jobs.length) this._ready = null;
    this.paint();
  }

  createView() {
    return new ResonantView({
      markup: ConversationJobsStrip.MARKUP,
      templates: { jobRow: ConversationJobsStrip.JOB, jobsReadyButton: ConversationJobsStrip.READY },
      state: { jobsFolded: false, jobsCount: '', jobsNow: '', jobsReady: [], jobRows: [] },
      handlers: {
        toggle: () => this._toggle(),
        reveal: () => this._ctx.main.revealMessage(this._ready.messageId),
        cancel: (job) => this._cancel(job.id),
      },
    });
  }

  viewState() {
    if (!this._jobs.length) return null;
    const first = this._jobs[0];
    const ready = this._ready && this._ready.messageId && this._ready.count > 0 ? this._ready : null;
    return {
      jobsFolded: this._collapsed,
      jobsCount: ConversationJobsText.count(this._jobs.length),
      jobsNow: this._collapsed ? [first.title, ConversationJobsText.line(first, this._stopping.has(first.id))].filter(Boolean).join(' · ') : '',
      jobsReady: ready ? [{ key: 'ready', text: `${ready.count} ready`, messageId: ready.messageId }] : [],
      jobRows: this._jobs.map((job) => this._row(job)),
    };
  }

  _row(job) {
    const stopping = this._stopping.has(job.id);
    return {
      key: job.id,
      id: job.id,
      title: job.title || '',
      line: ConversationJobsText.line(job, stopping),
      cancellable: !!job.cancellable,
      stopping,
      percent: ConversationJobsText.percent(job),
    };
  }

  _toggle() {
    this._collapsed = !this._collapsed;
    this.paint();
  }

  _cancel(id) {
    const { api } = this._ctx;
    if (!api.convJobs || typeof api.convJobs.cancel !== 'function') return;
    this._stopping.add(id);
    this.paint();
    Promise.resolve(api.convJobs.cancel(id)).catch(() => {});
  }

  _noteReady(payload) {
    const count = Array.isArray(payload.artifacts) ? payload.artifacts.length : 0;
    if (!this._jobs.length || !payload.messageId || !count) return;
    this._ready = { messageId: payload.messageId, count: (this._ready ? this._ready.count : 0) + count };
    this.paint();
  }

  static async _list(api, conversationId) {
    if (!conversationId || !api.convJobs || typeof api.convJobs.list !== 'function') return [];
    try {
      const reply = await api.convJobs.list(conversationId);
      return (reply && Array.isArray(reply.jobs)) ? reply.jobs : [];
    } catch (_) {
      return [];
    }
  }
}
