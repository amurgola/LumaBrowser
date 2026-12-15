import ByteFormatter from '../../format/ByteFormatter.js';
import InstallProgress from '../InstallProgress.js';

export default class RuntimeRowModel {
  static ACQUISITION_LABELS = {
    'github-release': 'GitHub Releases (auto-download)',
    'manual-source': 'source-only: build it yourself',
    extension: 'installed by its extension',
  };

  static NO_PREBUILT = 'no prebuilt for this platform';
  static PRERELEASE_TITLE = 'Replace this runtime with the newest upstream build, ahead of the stable release';

  static row(r, state = {}) {
    const advice = state.advice || null;
    const progress = state.progress || InstallProgress.IDLE;
    const busy = state.busy === true;
    return {
      key: r.id,
      id: r.id,
      name: r.name || r.id,
      expanded: state.expanded === true,
      adviceClass: advice ? `advice-${advice.tier}` : '',
      adviceText: advice && advice.why ? advice.why : '',
      adviceTone: advice ? `runtime-advice-${advice.tier}` : '',
      badges: RuntimeRowModel.badges(r, advice, state.update || null),
      primary: RuntimeRowModel._primary(r, state.update || null, busy),
      details: RuntimeRowModel._details(r, busy),
      progressActive: progress.active,
      progressPhase: progress.phase,
      progressBytes: progress.bytes,
      progressPercent: progress.percent,
      progressIndeterminate: progress.indeterminate,
    };
  }

  static statusLabel(r) {
    if (!r.installed) return 'not installed';
    if (r.source === 'manual') return 'registered';
    if (r.source === 'managed') return 'managed';
    return 'on PATH';
  }

  static backendFailed(r) {
    return !!(r.installed && r.backend && r.backend.checked && r.backend.ok === false);
  }

  static badges(r, advice, update) {
    const badges = [RuntimeRowModel._badge('status', RuntimeRowModel.statusLabel(r), r.installed ? 'ok' : 'muted')];
    if (r.staleManualRegistration && !r.installed) badges.push(RuntimeRowModel._badge('stale', 'registered path missing', 'bad', 'Registered binary no longer exists at its saved path'));
    if (RuntimeRowModel.backendFailed(r)) badges.push(RuntimeRowModel._badge('backend', 'backend failed to load', 'bad', (r.hardware && r.hardware.note) || r.backend.error || ''));
    else if (r.hardware && !r.hardware.ready) badges.push(RuntimeRowModel._badge('hardware', 'hardware: not ready', 'bad', r.hardware.note || ''));
    if (r.installed && r.probeError) badges.push(RuntimeRowModel._badge('probe', 'could not run: check system libraries', 'warn', r.probeError));
    const release = r.manifest && r.manifest.release;
    if (r.installed && release && release.channel === 'prerelease') badges.push(RuntimeRowModel._badge('prerelease', 'pre-release', 'accent', 'Installed from the pre-release channel: a build newer than the stable release'));
    if (advice && advice.tier === 'recommended') badges.push(RuntimeRowModel._badge('advice', '◆ recommended for this PC', 'accent runtime-advice-badge', advice.why));
    if (advice && advice.tier === 'unsuited') badges.push(RuntimeRowModel._badge('advice', 'not for this PC', 'muted runtime-advice-badge', advice.why));
    if (update && update.updateAvailable) {
      badges.push({ ...RuntimeRowModel._badge('update', 'Update available', '', update.latest ? `Installed ${update.current} → ${update.latest}` : ''), updatePill: true });
    }
    return badges;
  }

  static _badge(key, label, tone, title = '') {
    return { key, label, tone, title, updatePill: false };
  }

  static _primary(r, update, busy) {
    if (!r.installed) return [RuntimeRowModel._action(r, 'install', 'Install', busy)];
    if (update && update.updateAvailable) {
      const title = update.latest ? `Update ${update.current} → ${update.latest}` : 'Newer release available upstream';
      return [RuntimeRowModel._action(r, 'install', 'Update', busy, { title, key: 'update' })];
    }
    if (update) return [RuntimeRowModel._state('Up to date', true, update.current ? `Installed ${update.current} is the latest release` : '')];
    return [RuntimeRowModel._state('', false, '')];
  }

  static _state(label, current, title) {
    return { key: 'state', kind: 'state', label, current, title };
  }

  static _action(r, id, label, busy, { title = '', url = null, key = id } = {}) {
    return { key, kind: 'button', id, runtimeId: r.id, url, label, tone: '', title, disabled: busy };
  }

  static _details(r, busy) {
    const details = [{ key: 'desc', kind: 'desc', text: r.description || '' }];
    const meta = RuntimeRowModel._metaRows(r);
    if (meta.length) details.push({ key: 'meta', kind: 'meta', rows: meta });
    if (r.requirementNote) details.push(RuntimeRowModel._line('requires', 'Requires', [RuntimeRowModel._text(r.requirementNote)]));
    const backend = RuntimeRowModel._backendLine(r);
    if (backend) details.push(backend);
    details.push(...RuntimeRowModel._provenance(r));
    if (r.acquisition === 'manual-source' && r.manualSourceNote) details.push(RuntimeRowModel._line('build', 'How to build', [RuntimeRowModel._text(r.manualSourceNote)]));
    const actions = RuntimeRowModel._secondary(r, busy);
    if (actions.length) details.push({ key: 'actions', kind: 'actions', actions });
    return details;
  }

  static _metaRows(r) {
    const rows = [];
    if (r.version) rows.push({ key: 'version', label: 'Version', value: r.version, dim: false });
    if (r.binaryPath) rows.push({ key: 'path', label: 'Path', value: r.binaryPath, dim: true });
    return rows;
  }

  static _backendLine(r) {
    if (!r.installed || !r.backend || !r.backend.checked) return null;
    if (r.backend.ok) {
      const names = (r.backend.devices || []).filter((d) => d && !d.software).map((d) => `${d.id}: ${d.name}`);
      return RuntimeRowModel._line('backend', 'Devices', [RuntimeRowModel._text(names.join('; ') || 'none listed')]);
    }
    return RuntimeRowModel._line('backend', 'Backend', [RuntimeRowModel._text((r.hardware && r.hardware.note) || r.backend.error || 'did not load')]);
  }

  static _provenance(r) {
    if (!(r.repo && r.repo.owner && r.repo.repo)) return [];
    const slug = `${r.repo.owner}/${r.repo.repo}`;
    const label = RuntimeRowModel.ACQUISITION_LABELS[r.acquisition] || RuntimeRowModel.NO_PREBUILT;
    const lines = [RuntimeRowModel._line('source', 'Source', [
      RuntimeRowModel._link('repo', `github.com/${slug} ↗`, `https://github.com/${slug}`),
      RuntimeRowModel._text(` · ${label}`, 'label'),
    ])];
    const man = r.manifest;
    if (!(r.installed && r.source === 'managed' && man && man.asset && man.asset.name)) return lines;
    lines.push(RuntimeRowModel._line('downloaded', 'Downloaded', RuntimeRowModel._downloadedParts(man)));
    const sha = man.asset.sha256 ? String(man.asset.sha256) : '';
    if (sha) lines.push(RuntimeRowModel._line('sha', 'SHA-256', [{ key: 'sha', kind: 'path', text: `${sha.slice(0, 24)}…`, title: sha }]));
    return lines;
  }

  static _downloadedParts(man) {
    const companions = Array.isArray(man.companions) ? man.companions.filter((c) => c && c.status === 'installed').length : 0;
    let rest = man.asset.size ? ` · ${ByteFormatter.bytes(man.asset.size)}` : '';
    if (companions) rest += ` · +${companions} companion${companions === 1 ? '' : 's'}`;
    const parts = [{ key: 'asset', kind: 'strong', text: man.asset.name }];
    const tag = man.release && man.release.tag ? man.release.tag : '';
    if (tag && man.release.url) {
      parts.push(RuntimeRowModel._text(`${rest} · `, 'rest'), RuntimeRowModel._link('tag', `${tag} ↗`, man.release.url));
    } else {
      parts.push(RuntimeRowModel._text(tag ? `${rest} · ${tag}` : rest, 'rest'));
    }
    return parts;
  }

  static _line(key, label, parts) {
    return { key, kind: 'line', label, parts };
  }

  static _text(text, key = 'text') {
    return { key, kind: 'text', text };
  }

  static _link(key, text, url) {
    return { key, kind: 'link', text, id: 'open-external', url };
  }

  static _secondary(r, busy) {
    const out = [];
    if (r.installed) out.push(RuntimeRowModel._action(r, 'install', 'Reinstall…', busy));
    if (r.installed && r.source === 'managed') out.push(RuntimeRowModel._action(r, 'uninstall', 'Uninstall', busy));
    if (r.installed && r.source === 'manual') out.push(RuntimeRowModel._action(r, 'clear-binary', 'Clear registration', busy));
    if (r.installed) out.push(RuntimeRowModel._action(r, 'relocate', 'Relocate…', busy));
    if (r.acquisition === 'github-release' && r.assetSupported !== false) {
      out.push(RuntimeRowModel._action(r, 'install-prerelease', 'Download pre-release', busy, { title: RuntimeRowModel.PRERELEASE_TITLE }));
    }
    const link = RuntimeRowModel._externalLink(r, busy);
    if (link) out.push(link);
    return out;
  }

  static _externalLink(r, busy) {
    const repoPath = `${(r.repo && r.repo.owner) || ''}/${(r.repo && r.repo.repo) || ''}`;
    if (r.acquisition === 'manual-source') {
      return RuntimeRowModel._action(r, 'open-external', 'Build instructions', busy, { url: r.manualSourceUrl || `https://github.com/${repoPath}` });
    }
    if (!r.assetSupported && r.acquisition !== 'extension') {
      return RuntimeRowModel._action(r, 'open-external', 'See releases', busy, { url: `https://github.com/${repoPath}/releases` });
    }
    return null;
  }
}
