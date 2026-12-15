import RunTimeText from '../common/RunTimeText.js';
import TaskTemplates from './TaskTemplates.js';
import TriggerText from './TriggerText.js';

export default class TriggerHeaderRows {
  static UNATTENDED = 'runs state-changing tools unattended (desktop control too, when allowed)';

  static APPROVAL_CHOICES = [
    { decision: 'allow', icon: 'check', text: 'Allow', primary: true },
    { decision: 'allow_run', icon: '', text: 'Allow for this run' },
    { decision: 'allow_always', icon: '', text: 'Always allow {tool}' },
    { decision: 'deny', icon: '', text: 'Deny' },
  ];

  static state(info) {
    const { t } = info;
    const approval = info.pending && info.pending.approval;
    return {
      trigFacts: TriggerHeaderRows.facts(t, info.pending),
      trigPaused: t.pausedReason ? t.pausedReason + ' Fix the cause, then Resume.' : '',
      trigDrift: TriggerHeaderRows.drift(t),
      trigAdopt: TriggerHeaderRows.drift(t) ? [{ key: 'adopt', act: 'adopt', text: 'Use latest as sample', busy: false }] : [],
      trigApproval: !!approval,
      trigApprovalTool: approval ? approval.tool : '',
      trigApprovalDetail: approval ? approval.detail || '' : '',
      trigApprovalParams: approval && approval.params ? approval.params : '',
      trigApprove: approval ? TriggerHeaderRows.approvalButtons(approval) : [],
      trigSources: TriggerHeaderRows.sourceRows(info).map((row, index) => ({ key: `${index}:${row.kind}`, ...row })),
      trigPrompt: (t.action && t.action.prompt) || '',
      trigSample: t.sample ? TriggerText.prettyEvent(t.sample) : '',
      trigActions: TriggerHeaderRows.actions(t),
    };
  }

  static facts(t, pending) {
    const lead = [
      { text: TriggerText.statusLabel(t), off: !t.enabled },
      { text: TriggerHeaderRows.sourceFact(t), off: false },
      { text: String(t.fireCount || 0) + ' fire' + (t.fireCount === 1 ? '' : 's') + ' · ' + TriggerHeaderRows._lastFired(t), off: false },
    ];
    return lead.concat(TriggerHeaderRows.extraFacts(t, pending).map((text) => ({ text, off: false })))
      .map((fact, index) => ({ key: String(index), icon: '', ...fact }));
  }

  static kind(t) {
    return { isFile: t.kind === 'file', isPage: t.kind === 'page', isNotif: t.kind === 'notification' };
  }

  static sourceFact(t) {
    const src = t.source || {};
    const { isFile, isPage, isNotif } = TriggerHeaderRows.kind(t);
    const mode = (t.action && t.action.mode) || 'agent';
    if (isFile) return 'Folder watch · ' + mode + ' mode · ' + (src.events || ['add', 'change']).join(', ') + (src.allowWrite ? ' · may write' : '');
    if (isPage) return 'Page watch · ' + mode + ' mode';
    if (isNotif) return 'Web notification · ' + mode + ' mode';
    return 'Webhook' + (src.preset && src.preset !== 'generic' ? ' (' + src.preset + ')' : '') + ' · ' + mode + ' mode · '
      + (src.respond === 'result' ? 'sender waits for result' : 'ack immediately');
  }

  static extraFacts(t, pending) {
    const src = t.source || {};
    const { isFile, isPage, isNotif } = TriggerHeaderRows.kind(t);
    const facts = [];
    if (t._agent) facts.push(t._agent.missing ? 'agent ' + t._agent.id + ' (deleted)' : 'via agent ' + t._agent.name);
    if (t.action && t.action.expect) facts.push('result must have: ' + Object.keys(t.action.expect).join(', '));
    if (t.action && t.action.artifactRootId) facts.push('feeds artifact ' + t.action.artifactRootId);
    if (src.filter) facts.push('filter: ' + Object.keys(src.filter).join(', '));
    if (src.cooldownMs) facts.push('cooldown ' + Math.round(src.cooldownMs / 1000) + ' s');
    if (src.batch) facts.push('batch ' + Math.round(src.batch.windowMs / 1000) + ' s / ' + src.batch.max);
    facts.push(src.approval === 'ask' ? TriggerHeaderRows._approvalFact(src) : TriggerHeaderRows.UNATTENDED);
    if (src.quietHours) facts.push('quiet ' + src.quietHours.start + '–' + src.quietHours.end + (src.quietHours.mode === 'skip' ? ' (skips)' : ' (holds)'));
    if (src.memory) facts.push('remembers' + (src.memory.runs ? ' the last ' + src.memory.runs + ' runs' : ''));
    if (!isFile && !isPage && !isNotif && (src.preset === 'slack' || src.preset === 'github')) facts.push(src.botGuard === false ? 'bot loop guard OFF' : 'ignores bot messages');
    if (pending && pending.deferred) facts.push(TriggerHeaderRows._deferredFact(pending.deferred));
    return facts;
  }

  static drift(t) {
    const d = t.lastDrift;
    if (!d) return '';
    const parts = []
      .concat(d.missing && d.missing.length ? ['missing ' + d.missing.join(', ')] : [])
      .concat(d.typeChanged && d.typeChanged.length ? [d.typeChanged.map((c) => c.path + ' is now ' + c.to + ' (was ' + c.from + ')').join(', ')] : [])
      .concat(d.contentTypeChanged ? ['content type is now ' + d.contentTypeChanged.to] : []);
    return 'Payload shape changed since the test (' + String(d.count || 1) + '×): ' + parts.join('; ');
  }

  static approvalButtons(approval) {
    return TriggerHeaderRows.APPROVAL_CHOICES.map((choice) => TaskTemplates.button('approve', choice.icon, choice.text.replace('{tool}', approval.tool), {
      key: choice.decision, decision: choice.decision, primary: choice.primary === true,
    }));
  }

  static sourceRows(info) {
    const { t } = info;
    const { isFile, isPage, isNotif } = TriggerHeaderRows.kind(t);
    const src = t.source || {};
    if (isFile) return TriggerHeaderRows._folderRows(src, info.watch);
    if (isNotif) return TriggerHeaderRows._notificationRows(src);
    if (isPage) return TriggerHeaderRows._pageRows(src);
    return TriggerHeaderRows._webhookRows(info);
  }

  static actions(t) {
    const arm = t.enabled
      ? TaskTemplates.button('pause', 'pause', 'Pause')
      : TaskTemplates.button('arm', 'play', t.status === 'auto_paused' ? 'Resume' : 'Arm', {
        primary: !!t.armable, disabled: !t.armable, title: t.armable ? '' : 'Test the current configuration first',
      });
    return [
      TaskTemplates.button('test', 'play', 'Send test event', { disabled: !t.sample, title: t.sample ? '' : 'No sample yet' }),
      arm,
      TaskTemplates.button('edit', 'edit', 'Edit in chat'),
    ];
  }

  static url(scope, text, copyValue, copyTitle, title) {
    return {
      kind: 'url', scope, text, title: title === undefined ? text : title,
      copy: copyValue != null ? [{ key: 'copy', value: copyValue, title: copyTitle, icon: 'copy' }] : [],
    };
  }

  static _lastFired(t) {
    return t.lastFiredAt ? 'Last fired ' + RunTimeText.when(t.lastFiredAt) + (t.lastStatus ? ' (' + t.lastStatus + ')' : '') : 'Never fired';
  }

  static _approvalFact(src) {
    const always = Array.isArray(src.approvedTools) && src.approvedTools.length ? ' (always: ' + src.approvedTools.join(', ') + ')' : '';
    return 'asks before state-changing tools' + always;
  }

  static _deferredFact(deferred) {
    const at = new Date(deferred.resumesAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return String(deferred.count) + ' held until ' + at;
  }

  static _folderRows(src, watch) {
    const rows = [
      TriggerHeaderRows.url('folder', src.dir || '', src.dir || '', 'Copy path'),
      TriggerHeaderRows.url('match', (src.glob || '*') + (src.recursive ? ' · sub-folders' : ''), null, '', null),
    ];
    if (watch && watch.error) rows.push({ kind: 'error', text: 'Not watching: ' + watch.error });
    return rows;
  }

  static _notificationRows(src) {
    const rows = [];
    if (src.tabPartition) rows.push(TriggerHeaderRows.url('tab', src.tabTitle || src.tabUrl || src.tabPartition, null, '', src.tabUrl || ''));
    if (src.host) rows.push(TriggerHeaderRows.url('site', src.host, null, '', null));
    return rows;
  }

  static _pageRows(src) {
    return [
      TriggerHeaderRows.url('page', src.url || '', src.url || '', 'Copy URL'),
      TriggerHeaderRows.url('monitor', src.name || src.monitorId || '', null, '', null),
    ];
  }

  static _webhookRows(info) {
    const { t } = info;
    const urls = TriggerText.urls(t, info.baseUrls);
    const rows = urls.map((u) => TriggerHeaderRows.url(u.key, u.url, u.url, 'Copy URL'));
    rows.push(...TriggerHeaderRows._secretRows(t.source || {}, info.secret));
    if (urls.length) rows.push({ kind: 'curl', text: TriggerText.curl(urls[urls.length - 1].url, t.sample) });
    return rows;
  }

  static _secretRows(src, secret) {
    if (!(secret && (secret.required || secret.set || src.authHeader))) return [];
    const label = src.preset === 'slack' ? 'Slack signing secret' : (src.preset === 'github' ? 'GitHub webhook secret' : 'Auth token');
    const rows = [{
      kind: 'secret', value: '',
      placeholder: secret.set ? label + ' is set; paste to replace' : 'paste the ' + label.toLowerCase(),
      save: [TaskTemplates.button('secret', '', 'Save', { primary: !secret.set })],
    }];
    if (secret.required && !secret.set) rows.push({ kind: 'error', text: 'Not set: deliveries are refused until the ' + label.toLowerCase() + ' is entered.' });
    return rows;
  }
}
