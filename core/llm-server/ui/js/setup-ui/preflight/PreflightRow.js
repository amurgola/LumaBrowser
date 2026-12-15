import InstallProgress from '../InstallProgress.js';
import UiParts from '../../templates/UiParts.js';

export default class PreflightRow {
  static COPIED_MS = 1500;

  static FIX_ACTIONS = {
    'install-runtime': { id: 'install', label: 'Download and install', tone: 'primary', title: '' },
    'open-view': { id: 'open', label: 'Open Setup', tone: '', title: '' },
    'open-settings': { id: 'open-settings', label: 'Open Settings', tone: '', title: '' },
    'dismiss-vram': { id: 'dismiss-vram', label: 'Dismiss', tone: '', title: 'Hide until the pressure changes' },
    sysdeps: { id: 'recheck', label: 'Check again', tone: 'primary', title: '' },
  };

  static BUSY_LABELS = { recheck: 'Checking…' };

  static TEMPLATE = '<div class="preflight-row" res-style="severityClass" res-attr="{ \'data-fix-key\': fixKey || null }">'
    + '<div class="preflight-txt">'
    + '<div class="preflight-title" res-prop="title"></div>'
    + '<div class="preflight-detail" res-prop="detail"></div>'
    + '<div class="preflight-cmd" res-display="command"><code res-prop="command"></code>'
    + UiParts.button({ labelProp: 'copyLabel', on: 'copy', small: true }) + '</div>'
    + '<div class="preflight-detail" res-display="unmapped" res-prop="unmapped"></div>'
    + '<div res-prop="perRuntime" res-use="preflightLine"></div>'
    + '<div class="preflight-progress" res-attr="{ hidden: !progressActive }">'
    + '<div class="preflight-progress-label"><span res-prop="progressPhase"></span><span res-prop="progressBytes"></span></div>'
    + UiParts.progress('progressPercent', { indeterminateExpr: 'progressIndeterminate' })
    + '</div></div>'
    + '<div class="preflight-action" res-prop="actions" res-use="action"></div>'
    + '</div>';

  static LINE = '<div class="preflight-detail" res-prop="text"></div>';

  static TEMPLATES = { preflightRow: PreflightRow.TEMPLATE, preflightLine: PreflightRow.LINE };

  static fixKey(issue) {
    const fix = issue.fix || {};
    return fix.kind === 'install-runtime' ? `${fix.server}:${fix.runtimeId}` : '';
  }

  static key(issue, index) {
    if (issue.live === 'vram') return `vram:${issue.card}`;
    return PreflightRow.fixKey(issue) || `issue:${index}:${issue.title}`;
  }

  static row(issue, index, ui = {}) {
    const fix = issue.fix || {};
    const progress = ui.progress || InstallProgress.IDLE;
    const key = PreflightRow.key(issue, index);
    return {
      key,
      issue,
      severityClass: issue.severity === 'warning' ? 'is-warn' : 'is-error',
      fixKey: PreflightRow.fixKey(issue),
      title: issue.title || '',
      detail: issue.detail || '',
      ...PreflightRow._sysdeps(fix),
      copyLabel: ui.copied ? 'Copied' : 'Copy',
      actions: PreflightRow._actions(fix, key, ui.busy === true),
      progressActive: progress.active,
      progressPhase: progress.phase,
      progressBytes: progress.bytes,
      progressPercent: progress.percent,
      progressIndeterminate: progress.indeterminate,
    };
  }

  static _actions(fix, rowKey, busy) {
    const action = PreflightRow.FIX_ACTIONS[fix.kind];
    if (!action) return [];
    const label = busy && PreflightRow.BUSY_LABELS[action.id] ? PreflightRow.BUSY_LABELS[action.id] : action.label;
    return [{ key: action.id, ...action, rowKey, label, disabled: busy }];
  }

  static _sysdeps(fix) {
    if (fix.kind !== 'sysdeps') return { command: '', unmapped: '', perRuntime: [] };
    const unmapped = (fix.missing || []).filter((m) => !m.pkg).map((m) => (m.hint ? `${m.soname} (${m.hint})` : m.soname));
    return {
      command: fix.aptLine || '',
      unmapped: unmapped.length ? `Also needed but not in a known package: ${unmapped.join(', ')}` : '',
      perRuntime: (fix.byRuntime || []).map((r, index) => ({
        key: `${index}:${r.runtimeId || r.name}`,
        text: `${r.name}: ${(r.missing || []).map((m) => m.soname).join(', ')}`,
      })),
    };
  }
}
