import ByteFormatter from '../../format/ByteFormatter.js';
import ModelRowParts from '../../models/ModelRowParts.js';

export default class AddonRow {
  static ACTS = Object.freeze({ download: 'addon-dl', cancel: 'addon-cancel' });

  static SETUP_LABEL = 'Download & set up';

  static view(m, active) {
    const busy = !!(active && active.id === m.id);
    return ModelRowParts.row({
      key: m.id,
      expanded: busy,
      name: m.label || m.id,
      tags: AddonRow._tags(m),
      sizeText: (m.file && m.file.bytes) ? ByteFormatter.bytes(m.file.bytes) : '',
      actions: AddonRow._actions(m, busy, !!(active && !busy)),
      meta: [{ key: 'meta', kind: 'kv', cls: 'runtime-meta', rows: AddonRow._meta(m) }],
      dl: busy ? AddonRow.progress(active) : [],
      blurb: AddonRow._blurb(m),
    });
  }

  static progress(active) {
    return [ModelRowParts.progress(active)];
  }

  static _tags(m) {
    const rt = m.runtime;
    const tags = [ModelRowParts.badge('kind', m.kind || 'add-on', 'muted', 'Model format')];
    if (rt) {
      tags.push(ModelRowParts.badge('runtime', `${rt.name}${rt.installed ? '' : ' · not installed'}`, rt.installed ? 'ok' : 'muted', 'Bound runtime'));
      if (rt.hardware && !rt.hardware.ready) tags.push(ModelRowParts.badge('hardware', 'hardware: not ready', 'bad', rt.hardware.note || ''));
    }
    if (m.installed) tags.push(ModelRowParts.badge('installed', 'installed', 'ok'));
    if (m.licenseNote) tags.push(ModelRowParts.badge('license', 'license', 'warn', m.licenseNote));
    return tags;
  }

  static _actions(m, busy, otherBusy) {
    const rt = m.runtime;
    const setup = (extra) => [ModelRowParts.action('setup', '', AddonRow.SETUP_LABEL, { tone: 'primary', target: m.id, ...extra })];
    if (m.installed) return [];
    if (busy) return [ModelRowParts.action('cancel', AddonRow.ACTS.cancel, 'Cancel', { tone: 'danger', target: m.id })];
    if (otherBusy) return setup({ disabled: true, title: 'Another setup is in progress' });
    if (rt && !rt.installed && !rt.installable) return setup({ disabled: true, title: `${rt.name} cannot be installed automatically on this host` });
    return setup({ act: AddonRow.ACTS.download });
  }

  static _meta(m) {
    const row = (key, label, value, dim) => ({
      key, label, value, rowCls: 'runtime-meta-row', labelCls: 'runtime-meta-label', valueCls: dim ? 'runtime-meta-value dim' : 'runtime-meta-value',
    });
    const rt = m.runtime;
    const meta = [];
    if (m.file && m.file.bytes) meta.push(row('download', 'Download', `${ByteFormatter.bytes(m.file.bytes)} · ${m.file.filename}`));
    if (m.contextLength) meta.push(row('context', 'Context', `up to ${Number(m.contextLength).toLocaleString()} tokens`));
    if (rt) {
      meta.push(row('runtime', 'Runtime', `${rt.name} · ${AddonRow._runtimeState(rt)}`));
      if (rt.hardware && rt.hardware.note) meta.push(row('hardware', 'Hardware', rt.hardware.note));
    }
    if (m.destPath) meta.push(row('path', 'Path', m.destPath, true));
    return meta;
  }

  static _runtimeState(rt) {
    if (rt.installed) return `installed${rt.version ? ', ' + rt.version : ''}`;
    return rt.installable ? 'will be installed first' : 'cannot be installed automatically here';
  }

  static _blurb(m) {
    return (m.blurb ? [{ key: 'blurb', cls: 'img-mrow-blurb', text: m.blurb }] : [])
      .concat(m.licenseNote ? [{ key: 'license', cls: 'img-mrow-blurb img-license-note', text: m.licenseNote }] : []);
  }
}
