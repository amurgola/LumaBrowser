import TriggerSourceRows from './TriggerSourceRows.js';
import TriggerText from './TriggerText.js';

export default class TriggerStatusLines {
  static UNATTENDED = 'runs state-changing tools unattended (desktop control too, when allowed)';

  static REFUSED = {
    duplicate: 'duplicate delivery', unarmed: 'refused: not armed', rate_limited: 'rate limited', rejected: 'rejected',
    no_secret: 'refused: secret not set', queue_dropped: 'dropped: queue full', dropped: 'dropped', error: 'failed',
    filtered: 'filtered out', cooldown: 'skipped: cooldown', quiet: 'skipped: quiet hours',
  };

  static REFUSED_WINDOW_MS = 6 * 3600000;
  static DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  static rows(t, state, now = Date.now()) {
    return [
      TriggerStatusLines._failures(t),
      TriggerStatusLines._drift(t),
      TriggerStatusLines._restore(t, state.versions),
      TriggerStatusLines._approval(state.pending),
      ...TriggerStatusLines._pending(state.pending, now),
      TriggerStatusLines._agent(state.agent),
      TriggerStatusLines.gating(t),
      TriggerStatusLines.lastRefused(state.deliveries, now),
      TriggerStatusLines._expectations(t),
      TriggerStatusLines._sample(t),
      TriggerStatusLines._lastTest(t, now),
      state.note ? TriggerStatusLines.line('note', 'cm-trig-note ' + (state.note.cls || ''), state.note.text) : null,
    ].filter(Boolean);
  }

  static line(key, cls, text, { check = false, links = [] } = {}) {
    return { key, kind: 'line', cls: cls.trim(), check, text, links };
  }

  static gating(t) {
    const s = t.source || {};
    const bits = [];
    if (s.filter) { const n = Object.keys(s.filter).length; bits.push('filter: ' + n + ' rule' + (n === 1 ? '' : 's')); }
    if (s.cooldownMs) bits.push('cooldown ' + Math.round(s.cooldownMs / 1000) + ' s');
    if (s.batch) bits.push('batch ' + Math.round(s.batch.windowMs / 1000) + ' s / ' + s.batch.max);
    if (s.approval === 'ask') bits.push('asks before state-changing tools' + (Array.isArray(s.approvedTools) && s.approvedTools.length ? ' (always allowed: ' + s.approvedTools.join(', ') + ')' : ''));
    else bits.push(TriggerStatusLines.UNATTENDED);
    if (s.quietHours) bits.push(TriggerStatusLines._quietHours(s.quietHours));
    if (t.kind === 'webhook' && (s.preset === 'slack' || s.preset === 'github')) bits.push(s.botGuard === false ? 'bot loop guard OFF' : 'ignores bot messages');
    if (s.memory) bits.push('remembers' + (s.memory.runs ? ' the last ' + s.memory.runs + ' runs' : '') + (t.memory ? ' · notes saved' : ''));
    if (!bits.length) return null;
    return TriggerStatusLines.line('gating', 'cm-trig-hint', bits.join(' · '));
  }

  static lastRefused(deliveries, now = Date.now()) {
    const list = deliveries || [];
    const d = list.find((x) => TriggerStatusLines.REFUSED[x.outcome]);
    if (!d || now - new Date(d.at).getTime() > TriggerStatusLines.REFUSED_WINDOW_MS) return null;
    const newest = list[0];
    const stale = newest && newest.id !== d.id && (newest.outcome === 'fired' || newest.outcome === 'captured');
    return TriggerStatusLines.line('refused', 'cm-trig-last ' + (stale ? '' : 'error'), 'Last ' + TriggerStatusLines.REFUSED[d.outcome] + ' ' + TriggerText.when(d.at, now)
      + (d.detail ? ': ' + String(d.detail).slice(0, 120) : ''));
  }

  static _quietHours(q) {
    const days = Array.isArray(q.days) ? ' ' + q.days.map((d) => TriggerStatusLines.DAY_NAMES[d]).join(',') : '';
    return 'quiet ' + q.start + '–' + q.end + days + ' (' + (q.mode === 'skip' ? 'skips' : 'holds events') + ')';
  }

  static _failures(t) {
    if (t.pausedReason) return TriggerStatusLines.line('failures', 'cm-trig-last error', t.pausedReason);
    if (t.consecutiveFailures > 0 && t.status === 'armed') {
      return TriggerStatusLines.line('failures', 'cm-trig-last error', t.consecutiveFailures + ' failed run' + (t.consecutiveFailures === 1 ? '' : 's') + ' in a row');
    }
    return null;
  }

  static _drift(t) {
    const d = t.lastDrift;
    if (!d) return null;
    const bits = [];
    if (d.missing && d.missing.length) bits.push('missing ' + d.missing.join(', '));
    if (d.typeChanged && d.typeChanged.length) bits.push(d.typeChanged.map((c) => c.path + ' is now ' + c.to + ' (was ' + c.from + ')').join(', '));
    if (d.contentTypeChanged) bits.push('content type is now ' + d.contentTypeChanged.to);
    const text = 'Payload shape changed since the test (' + (d.count || 1) + '×): ' + bits.join('; ')
      + (d.added && d.added.length ? '; new: ' + d.added.slice(0, 6).join(', ') : '') + ' ';
    return TriggerStatusLines.line('drift', 'cm-trig-last error', text, { links: [TriggerSourceRows.link('adopt', 'Use latest as sample')] });
  }

  static _restore(t, versions) {
    if (!(versions && versions.previousTested && !t.enabled && t.status === 'needs_test')) return null;
    const tested = String(versions.previousTested);
    return TriggerStatusLines.line('restore', 'cm-trig-last', 'Instruction v' + versions.current + ' is untested. ',
      { links: [TriggerSourceRows.link('restore', 'Restore tested v' + tested, tested)] });
  }

  static _approval(pending) {
    const a = pending && pending.approval;
    if (!a) return null;
    const answer = (decision, text, extra = {}) => TriggerSourceRows.button('approve', '', text, { key: decision, decision, ...extra });
    return {
      key: 'approval', kind: 'approval', tool: a.tool, detail: a.detail || '', params: a.params || '',
      buttons: [
        answer('allow', 'Allow', { icon: 'CHECK', primary: true }),
        answer('allow_run', 'Allow for this run'),
        answer('allow_always', 'Always allow ' + a.tool),
        answer('deny', 'Deny'),
      ],
    };
  }

  static _pending(pending, now) {
    if (!pending) return [];
    const lines = [];
    if (pending.retry) {
      const secs = Math.max(0, Math.round((new Date(pending.retry.at).getTime() - now) / 1000));
      lines.push(TriggerStatusLines.line('retry', 'cm-trig-last', 'Retry ' + pending.retry.attempt + ' in ' + secs + ' s after a failed run'));
    }
    if (pending.deferred) {
      const d = pending.deferred;
      const at = new Date(d.resumesAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      lines.push(TriggerStatusLines.line('deferred', 'cm-trig-last', d.count + ' event' + (d.count === 1 ? '' : 's') + ' held for quiet hours until ' + at));
    }
    if (pending.batch > 0) {
      lines.push(TriggerStatusLines.line('batch', 'cm-trig-last', pending.batch + ' event' + (pending.batch === 1 ? '' : 's') + ' collected in the current batch window'));
    }
    return lines;
  }

  static _agent(agent) {
    if (!agent) return null;
    return agent.missing
      ? TriggerStatusLines.line('agent', 'cm-trig-last error', 'Runs through agent ' + agent.id + ', which no longer exists. Pick another agent in this chat.')
      : TriggerStatusLines.line('agent', 'cm-trig-hint', 'Runs through agent ' + agent.name);
  }

  static _expectations(t) {
    if (!(t.action && (t.action.expect || t.action.artifactRootId))) return null;
    const bits = [];
    if (t.action.expect) bits.push('result must have: ' + Object.keys(t.action.expect).join(', '));
    if (t.action.artifactRootId) bits.push('feeds artifact ' + t.action.artifactRootId);
    return TriggerStatusLines.line('expectations', 'cm-trig-hint', bits.join(' · '));
  }

  static _sample(t) {
    if (!t.sample || t.status === 'awaiting_sample') return null;
    return { key: 'sample', kind: 'sample', text: TriggerText.preview(t.sample) };
  }

  static _lastTest(t, now) {
    const test = t.lastTest;
    if (!test || t.status === 'awaiting_sample') return null;
    const text = (test.ok ? 'Test passed ' : 'Test failed ') + TriggerText.when(test.at, now)
      + (test.error ? ': ' + String(test.error).slice(0, 160) : '')
      + (test.configHash && !t.armable && test.ok ? ' (before the last edit)' : '');
    return TriggerStatusLines.line('last-test', 'cm-trig-last ' + (test.ok ? 'ok' : 'error'), text, { check: !!test.ok });
  }
}
