import ByteFormatter from '../format/ByteFormatter.js';
import UiParts from '../templates/UiParts.js';

export default class MusicRuntimeMarkup {
  static STATUS_PILLS = { ready: ['ok', 'Running'], starting: ['accent', 'Starting…'], error: ['danger', 'Error'] };

  static MARKUP = '<span res-display="mode === \'message\'" res="message"></span>'
    + '<div res-display="mode === \'runtime\'">'
    + '<div class="kv-row"><span class="kv-key">Runtime</span><span class="kv-val"><span res="runtimeName"></span>'
    + '<span res-display="runtimeVersion"> <span class="luma-muted" res="runtimeVersion"></span></span></span></div>'
    + '<div class="kv-row"><span class="kv-key">Status</span><span class="kv-val" res="statusText"></span></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0" res="hwPills" res-use="musicHwPill" res-container></div>'
    + '<p class="luma-muted" res="description"></p>'
    + '<p class="luma-muted" res="requirementNote" res-display="requirementNote"></p>'
    + '<div class="plan-error" res-display="staleShown"><div class="plan-error-title">Rebuild needed</div>'
    + '<div class="plan-error-advice">This environment was built with an older setup recipe and is missing pieces the current server needs (MiniMax-Music3 support, build tools). Click Reinstall to rebuild it.</div></div>'
    + '<div res="progress" res-use="musicProgress" res-use-by="kind" res-container></div>'
    + '<div class="plan-action-row">'
    + UiParts.button({
      labelVar: 'installLabel', on: 'install', small: true, id: 'musicInstallBtn',
      style: 'installPrimary ? \'primary\' : \'\'', attrs: 'disabled: installDisabled',
    }) + ' '
    + UiParts.button({
      label: 'Cancel', on: 'cancelInstall', small: true, id: 'musicCancelInstallBtn', display: 'installing',
    }) + ' '
    + UiParts.button({
      label: 'Check for updates', on: 'checkUpdates', small: true, id: 'musicCheckUpdatesBtn',
      display: 'installed', attrs: 'disabled: installing',
    }) + ' '
    + UiParts.button({
      label: 'Uninstall', on: 'uninstall', tone: 'danger', small: true, id: 'musicUninstallBtn',
      display: 'installed', attrs: 'disabled: uninstallLocked',
    }) + ' '
    + UiParts.button({
      label: 'Stop server', on: 'stop', tone: 'danger', small: true, id: 'musicStopBtn', display: 'running',
    })
    + '</div></div>';

  static TEMPLATES = {
    musicHwPill: '<span class="luma-badge" res-prop="label" res-style="item.ok ? \'ok\' : \'danger\'" res-attr="{ title: item.title || null }"></span>',
    musicProgress: '<div class="luma-muted">Preparing install…</div>',
    'musicProgress:download': '<div class="luma-muted" res-prop="text"></div>',
    'musicProgress:failed': '<div class="plan-error"><div class="plan-error-title">Install failed</div>'
      + '<div class="plan-error-advice" res-prop="text"></div></div>',
    'musicProgress:installing': '<div class="luma-muted">Installing Python environment… this pulls several GB of CUDA wheels and can take a while.'
      + '<br><code id="musicInstallLine" res-prop="text"></code></div>',
  };

  static pill(state, installed) {
    return MusicRuntimeMarkup.STATUS_PILLS[state] || ['accent', installed ? 'Installed' : 'Not installed'];
  }

  static isStaleBuild(row) {
    const want = row.pythonPackage || {};
    const have = (row.manifest && row.manifest.package) || {};
    const wantRef = want.sourceArchive && want.sourceArchive.ref;
    const refStale = !!(wantRef && have.sourceRef !== wantRef);
    const revStale = want.envRevision != null && (have.envRevision || 1) !== want.envRevision;
    return !!(row.installed && row.source === 'managed' && (refStale || revStale));
  }

  static message(text) {
    return { mode: 'message', message: text };
  }

  static state(row, progress, running) {
    const installing = !!progress && progress.phase !== 'failed';
    const stale = MusicRuntimeMarkup.isStaleBuild(row);
    return {
      mode: 'runtime',
      message: '',
      runtimeName: row.name,
      runtimeVersion: row.version ? `v${row.version}` : '',
      statusText: row.installed ? `Installed${row.manifest && row.manifest.mode === 'wsl' ? ' (inside WSL2)' : ''}` : 'Not installed',
      hwPills: MusicRuntimeMarkup._pills(row),
      description: row.description || '',
      requirementNote: row.requirementNote || '',
      staleShown: stale && !installing,
      progress: MusicRuntimeMarkup._progress(progress),
      ...MusicRuntimeMarkup._install(row, installing, running, stale),
      installing,
      installed: !!row.installed,
      uninstallLocked: installing || !!running,
      running: !!running,
    };
  }

  static _pill(key, ok, labelOk, labelBad, note) {
    return { key, ok: !!ok, label: ok ? labelOk : labelBad, title: note || '' };
  }

  static _pills(row) {
    const pills = [MusicRuntimeMarkup._pill('hardware', row.hardware && row.hardware.ready, 'Hardware ready', 'Hardware not ready', row.hardware && row.hardware.note)];
    if (row.wsl) {
      pills.push(MusicRuntimeMarkup._pill('wsl', row.wsl.wsl2, `WSL2 (${row.wsl.distro || ''})`, 'WSL2 missing', row.wsl.note));
      pills.push(MusicRuntimeMarkup._pill('gpu', row.wsl.nvidiaDriverOk, 'GPU visible in WSL', 'GPU not visible in WSL', row.wsl.note));
    }
    return pills;
  }

  static _progress(p) {
    if (!p) return [];
    if (p.phase === 'download') {
      const received = p.received || 0;
      const total = p.total || 0;
      return [{ key: 'download', kind: 'download', text: `Downloading installer… ${ByteFormatter.bytes(received)}${total ? ` / ${ByteFormatter.bytes(total)}` : ''}` }];
    }
    if (p.phase === 'failed') return [{ key: 'failed', kind: 'failed', text: p.error || '' }];
    if (p.phase === 'installing' || p.phase === 'extracted') return [{ key: 'installing', kind: 'installing', text: p.label || '' }];
    return [{ key: 'preparing', kind: 'preparing' }];
  }

  static _install(row, installing, running, stale) {
    if (!row.installed) return { installLabel: 'Install SGLang-Omni', installPrimary: true, installDisabled: !(row.assetSupported && !installing) };
    const update = row.update;
    if (update && update.available) return { installLabel: `Update to ${update.latest}`, installPrimary: true, installDisabled: installing };
    return { installLabel: 'Reinstall', installPrimary: stale, installDisabled: installing || !!running };
  }
}
