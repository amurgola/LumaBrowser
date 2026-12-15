import ByteFormatter from '../format/ByteFormatter.js';
import ModelRowParts from '../models/ModelRowParts.js';
import ModelTree from '../models/ModelTree.js';
import ModelTreeOptions from '../models/ModelTreeOptions.js';
import CatalogModelRow from './CatalogModelRow.js';
import Int8WeightsBlock from './Int8WeightsBlock.js';

export default class InstalledModelRow {
  static KIND_LABEL = { generate: 'generation', edit: 'edit', video: 'video' };

  static KIND_SHORT = { generate: 'gen', edit: 'edit', video: 'video' };

  static FILE_ROLE_LABEL = { vae: 'VAE', llm: 'text encoder', vision: 'vision projector', diffusion: 'weights', clip_l: 'CLIP', t5xxl: 'T5' };

  static kindOf(m) {
    return m.kind === 'edit' ? 'edit' : (m.kind === 'video' ? 'video' : 'generate');
  }

  static view(m, defaults, downloading, int8Build = null, pos = null) {
    const d = defaults || {};
    const kind = InstalledModelRow.kindOf(m);
    const pinnedId = kind === 'edit' ? d.editModelId : (kind === 'video' ? d.videoModelId : d.modelId);
    const unified = kind === 'generate' && !!m.supportsEdit;
    const flags = { kind, pinned: pinnedId === m.id, unified, editPinned: unified && d.editModelId === m.id };
    return ModelRowParts.row({
      key: m.id,
      heads: ModelTreeOptions.heads(pos),
      name: pos ? ModelTree.rowName(m) : (m.label || m.id),
      tags: (pos && ModelTree.showsQuant(m) ? ModelTreeOptions.quantTags(m) : []).concat(InstalledModelRow._tags(m, flags)),
      sizeText: InstalledModelRow._sizeText(m),
      actions: InstalledModelRow._actions(m, flags, downloading),
      meta: [{ key: 'meta', kind: 'kv', cls: 'img-mrow-meta', rows: InstalledModelRow._meta(m) }],
      dl: Int8WeightsBlock.blocks(m.id, m.int8Weights, int8Build),
    });
  }

  static _files(m) {
    return m.files ? Object.keys(m.files).filter((k) => m.files[k] && m.files[k].path) : [];
  }

  static _sizeText(m) {
    const total = InstalledModelRow._files(m).reduce((s, k) => s + (m.files[k].bytes || 0), 0);
    return total ? ByteFormatter.bytes(total) : '';
  }

  static _roleLabel(update) {
    return InstalledModelRow.FILE_ROLE_LABEL[update.role] || update.role;
  }

  static _fileUpdates(m) {
    return Array.isArray(m.fileUpdates) ? m.fileUpdates : [];
  }

  static _tags(m, f) {
    const badge = ModelRowParts.badge;
    const tags = [badge('kind', f.unified ? 'generation + edit' : InstalledModelRow.KIND_LABEL[f.kind], f.kind === 'video' ? 'accent' : 'muted', 'Image category')];
    if (f.pinned) tags.push(badge('default', `${InstalledModelRow.KIND_SHORT[f.kind]} default`, 'accent'));
    if (f.editPinned) tags.push(badge('edit-default', 'edit default', 'accent'));
    InstalledModelRow._fileUpdates(m).forEach((u, index) => tags.push(badge(`update${index}`, `${InstalledModelRow._roleLabel(u)} update`, 'accent',
      u.note || `Newer ${InstalledModelRow._roleLabel(u)} available: ${u.file}`)));
    if (m.licenseNote) tags.push(badge('nc', 'NC', 'warn', m.licenseNote));
    if (m.manifest && m.manifest.imported) tags.push(badge('imported', 'imported', 'accent', 'Imported fine-tune'));
    return tags.concat(CatalogModelRow.trainableTags(m));
  }

  static _actions(m, f, downloading) {
    const action = (key, act, label, extra = {}) => ModelRowParts.action(key, act, label, { target: m.id, ...extra });
    const short = InstalledModelRow.KIND_SHORT[f.kind];
    const actions = [];
    if (!f.pinned) actions.push(action('pin', 'pin', `Pin as ${short} default`, { tone: 'primary', pinKind: f.kind }));
    if (f.unified && !f.editPinned) actions.push(action('pin-edit', 'pin', 'Pin as edit default', { tone: 'primary', pinKind: 'edit' }));
    actions.push(action('tune', 'tune', 'Tune', { title: 'Steps, guidance, sampler and more for this model' }));
    actions.push(...InstalledModelRow._updateActions(m, downloading, action));
    actions.push(...InstalledModelRow._moveActions(f, action));
    actions.push(action('loras', 'loras', 'LoRAs / speed'));
    actions.push(...InstalledModelRow._civitaiActions(m, action));
    actions.push(action('uninstall', 'uninstall', 'Remove'));
    return actions;
  }

  static _civitaiActions(m, action) {
    const url = m.civitai && m.civitai.pageUrl;
    if (!url || !/^https:\/\/civitai\.com\//i.test(url)) return [];
    return [action('civitai', 'civitai-page', 'CivitAI page', { href: url, title: "Open this model's CivitAI page in a tab" })];
  }

  static _updateActions(m, downloading, action) {
    return InstalledModelRow._fileUpdates(m).map((u, index) => action(`update${index}`, 'update-file',
      `Update ${InstalledModelRow._roleLabel(u)}${u.approxBytes ? ' · ' + ByteFormatter.bytes(u.approxBytes) : ''}`,
      { tone: 'primary', role: u.role, title: u.note || '', disabled: !!downloading }));
  }

  static _moveActions(f, action) {
    return ['generate', 'edit', 'video']
      .filter((k) => k !== f.kind && !(f.unified && k === 'edit'))
      .map((to) => {
        const label = InstalledModelRow.KIND_LABEL[to];
        return action(`move-${to}`, 'move', `Move to ${label[0].toUpperCase() + label.slice(1)}`, { to });
      });
  }

  static _meta(m) {
    const files = InstalledModelRow._files(m);
    const row = (key, label, value, dim) => ({
      key, label, value, rowCls: 'img-mrow-meta-row', labelCls: 'img-mrow-meta-label', valueCls: dim ? 'img-mrow-meta-value dim' : 'img-mrow-meta-value',
    });
    return [row('name', 'Name', m.displayName || m.label || m.id), row('files', 'Files', files.length ? files.join(', ') : 'n/a', true)]
      .concat(m.dir ? [row('path', 'Path', m.dir, true)] : []);
  }
}
