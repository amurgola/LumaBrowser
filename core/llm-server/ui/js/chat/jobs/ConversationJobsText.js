export default class ConversationJobsText {
  static count(running) {
    return `${running} task${running === 1 ? '' : 's'} running`;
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
}
