import InstallProgress from '../setup-ui/InstallProgress.js';
import ProgressPercent from './ProgressPercent.js';

export default class ImageRuntimeRow {
  static NO_BUILD_TITLE = 'No prebuilt download exists for this system. Build it yourself and use Locate, or pick another runtime.';

  static VERSION_CHARS = 80;

  static row(r, state = {}) {
    const slot = state.progress || null;
    const installing = !!(slot && slot.phase !== 'failed');
    const pending = state.pending || null;
    const strip = ImageRuntimeRow.strip(slot);
    return {
      key: r.id,
      id: r.id,
      name: r.name || r.id,
      expanded: state.expanded === true,
      adviceClass: '',
      adviceText: '',
      adviceTone: '',
      badges: ImageRuntimeRow.badges(r, state.update || null),
      primary: ImageRuntimeRow._primary(r, slot, state.update || null, pending),
      details: ImageRuntimeRow._details(r, installing, pending),
      progressActive: strip.active,
      progressPhase: strip.phase,
      progressBytes: strip.bytes,
      progressPercent: strip.percent,
      progressIndeterminate: strip.indeterminate,
      progressTone: strip.tone,
    };
  }

  static badges(r, update) {
    const hwReady = !!(r.hardware && r.hardware.ready);
    const ready = hwReady && (!!r.installed || r.assetSupported !== false);
    const badges = [ImageRuntimeRow._badge('status', r.installed ? 'installed' : 'not installed', r.installed ? 'ok' : 'muted')];
    if (r.hardware) {
      if (ready) badges.push(ImageRuntimeRow._badge('hardware', 'ready', 'ok'));
      else if (hwReady) badges.push(ImageRuntimeRow._badge('hardware', 'no build for this system', 'warn', ImageRuntimeRow.NO_BUILD_TITLE));
      else badges.push(ImageRuntimeRow._badge('hardware', r.hardware.note || 'unavailable', 'warn', r.hardware.note || ''));
    }
    if (r.installed && r.probeError) badges.push(ImageRuntimeRow._badge('probe', 'could not run: check system libraries', 'warn', r.probeError));
    if (r.installed && update && update.updateAvailable) {
      badges.push({ ...ImageRuntimeRow._badge('update', 'Update available', '', update.latest ? `Installed ${update.current} → ${update.latest}` : ''), updatePill: true });
    }
    return badges;
  }

  static strip(slot) {
    if (!slot) return { ...InstallProgress.IDLE, tone: '' };
    if (slot.phase === 'failed') {
      return { active: true, phase: `Failed: ${slot.error || 'unknown'}`, bytes: '', percent: 0, indeterminate: false, tone: 'fit-note bad' };
    }
    const percent = ProgressPercent.of(slot.received, slot.total);
    const update = percent == null
      ? { phase: ImageRuntimeRow.phaseLabel(slot.phase, null), indeterminate: true }
      : { phase: ImageRuntimeRow.phaseLabel(slot.phase, percent), received: slot.received, total: slot.total };
    return { ...InstallProgress.next(null, update), tone: '' };
  }

  static phaseLabel(phase, percent) {
    const suffix = percent == null ? '' : ' ' + percent + '%';
    if (phase === 'starting') return 'Starting…';
    if (phase === 'resolved') return 'Resolved';
    if (phase === 'download') return 'Downloading' + suffix;
    if (phase === 'companion') return 'Companion' + suffix;
    if (phase === 'extracting') return 'Extracting…';
    if (phase === 'extracted') return 'Extracted';
    return '…';
  }

  static _badge(key, label, tone, title = '') {
    return { key, label, tone, title, updatePill: false };
  }

  static _primary(r, slot, update, pending) {
    if (slot && slot.phase !== 'failed') return [];
    if (r.installed && !slot) {
      if (update && update.updateAvailable) {
        const title = update.latest ? `Update ${update.current} → ${update.latest}` : 'Newer release available upstream';
        return [ImageRuntimeRow._action(r, 'install', 'Update', pending, { key: 'update', title })];
      }
      if (update) return [ImageRuntimeRow._state('Up to date', true, update.current ? `Installed ${update.current} is the latest release` : '')];
      return [ImageRuntimeRow._state('', false, '')];
    }
    return [ImageRuntimeRow._action(r, 'install', r.installed ? 'Retry' : 'Install', pending)];
  }

  static _state(label, current, title) {
    return { key: 'state', kind: 'state', label, current, title };
  }

  static _action(r, id, label, pending, { key = id, title = '' } = {}) {
    const busy = !!(pending && pending.key === key);
    return { key, kind: 'button', id, runtimeId: r.id, url: null, label: busy ? pending.label : label, tone: '', title, disabled: busy };
  }

  static _details(r, installing, pending) {
    const details = [];
    if (r.description) details.push({ key: 'desc', kind: 'desc', text: r.description });
    if (r.acquisition === 'manual-source' && r.manualSourceNote) details.push({ key: 'build', kind: 'desc', text: r.manualSourceNote });
    const meta = ImageRuntimeRow._metaRows(r);
    if (meta.length) details.push({ key: 'meta', kind: 'meta', rows: meta });
    const actions = ImageRuntimeRow._secondary(r, installing, pending);
    if (actions.length) details.push({ key: 'actions', kind: 'actions', actions });
    return details;
  }

  static _metaRows(r) {
    const rows = [];
    if (r.installed && r.version) rows.push({ key: 'version', label: 'Version', value: String(r.version).slice(0, ImageRuntimeRow.VERSION_CHARS), dim: false });
    if (r.binaryPath) rows.push({ key: 'path', label: 'Path', value: r.binaryPath, dim: true });
    return rows;
  }

  static _secondary(r, installing, pending) {
    const actions = [];
    if (r.installed && !installing) actions.push(ImageRuntimeRow._action(r, 'install', 'Reinstall…', pending, { key: 'reinstall' }));
    if (r.installed && r.source === 'managed') actions.push(ImageRuntimeRow._action(r, 'uninstall', 'Uninstall', pending));
    if (r.installed && r.source === 'manual') actions.push(ImageRuntimeRow._action(r, 'clear', 'Clear registration', pending));
    if (r.installed) actions.push(ImageRuntimeRow._action(r, 'relocate', 'Relocate…', pending));
    return actions;
  }
}
