export default class WorkLogHandoffs {
  static KINDS = new Set(['Delegated', 'DelegationAnswered', 'DelegationOverdue']);

  static collect(entries) {
    const byId = new Map();
    for (const entry of entries) {
      if (!WorkLogHandoffs.KINDS.has(entry.kind)) continue;
      const refs = entry.refs || {};
      const id = refs.delegationId || entry.id;
      const handoff = byId.get(id) || { delegationId: id, who: '', task: '', askedAt: refs.askedAt || entry.at, answeredMinutes: null, overdue: false };
      handoff.who = handoff.who || refs.contactName || 'Someone';
      handoff.task = handoff.task || refs.taskTitle || '';
      if (entry.kind === 'DelegationAnswered') handoff.answeredMinutes = Number(refs.minutes) || 0;
      if (entry.kind === 'DelegationOverdue') handoff.overdue = true;
      byId.set(id, handoff);
    }
    return [...byId.values()].sort((a, b) => a.who.localeCompare(b.who) || String(a.askedAt).localeCompare(String(b.askedAt)));
  }

  static part(entries) {
    const handoffs = WorkLogHandoffs.collect(entries);
    if (!handoffs.length) return null;
    return {
      key: 'handoffs',
      kind: 'handoffs',
      rows: [{ key: 'title', kind: 'title' }, ...handoffs.map((handoff) => ({
        key: `handoff:${handoff.delegationId}`,
        kind: '',
        delegationId: handoff.delegationId,
        who: handoff.who,
        task: handoff.task,
        outcome: WorkLogHandoffs.outcome(handoff),
        overdue: handoff.overdue && handoff.answeredMinutes === null,
      }))],
    };
  }

  static outcome(handoff) {
    const answered = handoff.answeredMinutes === null ? '' : `answered after ${WorkLogHandoffs.duration(handoff.answeredMinutes)}`;
    if (handoff.overdue) return answered ? `No answer by check-back, then ${answered}` : 'No answer by check-back';
    return answered ? answered.charAt(0).toUpperCase() + answered.slice(1) : 'Waiting';
  }

  static duration(minutes) {
    const whole = Math.max(0, Math.round(Number(minutes) || 0));
    if (whole < 1) return 'under a minute';
    if (whole < 60) return `${whole} min`;
    if (whole < 48 * 60) {
      const rest = whole % 60;
      return rest ? `${Math.floor(whole / 60)} h ${rest} min` : `${Math.floor(whole / 60)} h`;
    }
    return `${Math.round(whole / (24 * 60))} days`;
  }
}
