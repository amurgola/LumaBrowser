import FoldMemory from '../setup/FoldMemory.js';
import ByteFormatter from '../format/ByteFormatter.js';
import SetupTemplates from '../setup-ui/SetupTemplates.js';

export default class GroundingCardModel {
  static STATE_LABEL = { idle: 'Stopped', starting: 'Loading…', ready: 'Running', stopping: 'Stopping…', error: 'Error' };

  static FOLD_KEY = 'grounding.change';

  static pill(view) {
    if (!view.configured) return { text: 'Not set up', tone: '' };
    const tone = view.state === 'ready' ? 'ok' : view.state === 'error' ? 'danger' : '';
    return { text: GroundingCardModel.stateLabel(view), tone };
  }

  static stateLabel(view) {
    return GroundingCardModel.STATE_LABEL[view.state] || view.state || '';
  }

  static state(s) {
    const view = s.view;
    const running = view.state === 'ready' || view.state === 'starting';
    const blocked = !!(s.busy || s.dl);
    const rows = (view.recommended || []).map((rec) => GroundingCardModel._recommendedRow(rec, s, blocked));
    return {
      configured: !!view.configured,
      statusRows: view.configured ? GroundingCardModel._statusRows(view) : [],
      lastError: s.error || view.lastError || '',
      recommended: view.configured ? [] : rows,
      foldRecommended: view.configured ? rows : [],
      actions: GroundingCardModel._actions(view, running, s, blocked),
      foldActions: view.configured ? [GroundingCardModel._action('pick', blocked)] : [],
      foldOpen: s.dl ? true : FoldMemory.isOpen(GroundingCardModel.FOLD_KEY, false),
      desktopShown: !!(s.desktop && s.desktop.supported),
      desktopEnabled: !!(s.desktop && s.desktop.enabled),
    };
  }

  static _statusRows(view) {
    const port = view.port ? [{ key: 'port', kind: 'muted', text: `:${view.port}` }] : [];
    return [
      SetupTemplates.kv('model', 'Model', view.modelName || ''),
      SetupTemplates.kv('server', 'Server', GroundingCardModel.stateLabel(view), port),
    ];
  }

  static _recommendedRow(rec, s, blocked) {
    const kind = GroundingCardModel._recommendedKind(rec, s);
    return {
      key: `${rec.id}:${kind}`,
      id: rec.id,
      kind,
      label: rec.label,
      blocked,
      downloadTone: s.view.configured ? '' : 'primary',
      downloadLabel: `Download (~${rec.approxGb} GB)`,
      progressText: kind === 'downloading' ? GroundingCardModel._progressText(s.dl) : '',
    };
  }

  static _recommendedKind(rec, s) {
    if (s.dl && s.dl.id === rec.id) return 'downloading';
    if (s.view.configured && s.view.modelPath && s.view.modelPath.endsWith(rec.file)) return 'inUse';
    return rec.installed ? 'use' : 'download';
  }

  static _progressText(dl) {
    const percent = dl.total ? Math.round((dl.received / dl.total) * 100) : 0;
    return `${dl.file || ''} ${percent}% (${ByteFormatter.bytes(dl.received)} / ${ByteFormatter.bytes(dl.total)})`;
  }

  static _actions(view, running, s, blocked) {
    const actions = [];
    if (!view.configured) actions.push(GroundingCardModel._action('pick', blocked));
    if (view.configured && !running) actions.push(GroundingCardModel._action('start', !!s.busy));
    if (running) actions.push(GroundingCardModel._action('stop', false));
    if (view.configured) actions.push(GroundingCardModel._action('clear', !!s.busy || running));
    return actions;
  }

  static _action(kind, disabled) {
    return { key: kind, kind, disabled };
  }
}
