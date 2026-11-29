import ChatIcons from '../ChatIcons.js';
import HtmlEscaper from '../../format/HtmlEscaper.js';

export default class ConversationJobsHtml {
  static build(jobs, stopping = new Set(), { collapsed = false, ready = null } = {}) {
    if (!jobs.length) return '';
    return ConversationJobsHtml.head(jobs, stopping, collapsed, ready)
      + (collapsed ? '' : `<div class="cm-jobs-list">${jobs.map((job) => ConversationJobsHtml.row(job, stopping.has(job.id))).join('')}</div>`);
  }

  static head(jobs, stopping, collapsed, ready = null) {
    const esc = HtmlEscaper.escape;
    const first = jobs[0];
    const now = collapsed ? [first.title, ConversationJobsHtml.line(first, stopping.has(first.id))].filter(Boolean).join(' · ') : '';
    return '<div class="cm-jobs-head">'
      + `<button class="cm-plan-toggle" type="button" data-jobs-toggle aria-expanded="${collapsed ? 'false' : 'true'}" title="${collapsed ? 'Show the tasks' : 'Hide the tasks'}">${ChatIcons.chevron}</button>`
      + `<span class="cm-jobs-count">${ConversationJobsHtml.count(jobs.length)}</span>`
      + `<span class="cm-jobs-now">${esc(now)}</span>`
      + ConversationJobsHtml._ready(ready)
      + '</div>';
  }

  static count(running) {
    return `${running} task${running === 1 ? '' : 's'} running`;
  }

  static row(job, isStopping) {
    const esc = HtmlEscaper.escape;
    const percent = ConversationJobsHtml.percent(job);
    const bar = percent == null ? '' : `<div class="cm-job-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><div class="cm-job-bar-fill" style="width:${percent}%"></div></div>`;
    return `<div class="cm-job" data-job-id="${esc(job.id)}">`
      + '<div class="cm-job-head"><span class="cm-job-dot"></span>'
      + `<span class="cm-job-title">${esc(job.title)}</span>`
      + `<span class="cm-job-detail">${esc(ConversationJobsHtml.line(job, isStopping))}</span>`
      + ConversationJobsHtml._cancel(job, isStopping)
      + `</div>${bar}</div>`;
  }

  static line(job, isStopping) {
    if (isStopping) return 'stopping…';
    const facts = [];
    if (job.detail) facts.push(job.detail);
    if (job.step != null && job.totalSteps) facts.push(`step ${job.step} of ${job.totalSteps}`);
    if (job.timeLeft) facts.push(`about ${job.timeLeft} left`);
    return facts.join(' · ');
  }

  static percent(job) {
    const total = Number(job.totalSteps);
    const step = Number(job.step);
    if (job.step == null || !(total > 0) || !(step >= 0)) return null;
    return Math.max(0, Math.min(100, Math.round((step / total) * 100)));
  }

  static _ready(ready) {
    if (!ready || !ready.messageId || !(ready.count > 0)) return '';
    return `<button class="cm-jobs-ready" type="button" data-jobs-ready="${HtmlEscaper.escape(ready.messageId)}" title="Show it in the conversation">${ready.count} ready</button>`;
  }

  static _cancel(job, isStopping) {
    if (!job.cancellable) return '';
    return `<button class="cm-job-cancel" data-job-cancel="${HtmlEscaper.escape(job.id)}"${isStopping ? ' disabled' : ''}>Cancel</button>`;
  }
}
