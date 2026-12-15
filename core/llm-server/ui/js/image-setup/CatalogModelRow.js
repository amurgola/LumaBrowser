import ByteFormatter from '../format/ByteFormatter.js';
import ModelRowParts from '../models/ModelRowParts.js';
import ModelTree from '../models/ModelTree.js';
import ModelTreeOptions from '../models/ModelTreeOptions.js';
import DownloadDetail from './DownloadDetail.js';
import QuantPicker from './QuantPicker.js';

export default class CatalogModelRow {
  static ACTS = Object.freeze({ download: 'dl', downloadNc: 'dl-nc', cancel: 'dl-cancel' });

  static view(m, installed, dl, vramBytes, pos = null) {
    const isInstalled = installed.some((x) => x.id === m.id);
    const isDownloading = !!(dl && dl.id === m.id);
    const quant = (!isInstalled && !dl) ? QuantPicker.entries(m, vramBytes) : [];
    const sizeBytes = quant.length ? QuantPicker.totalBytes(m, quant[0].value) : CatalogModelRow._approxTotal(m);
    const actions = CatalogModelRow._actions(m, isInstalled, isDownloading, dl);
    return ModelRowParts.row({
      key: m.id,
      expanded: isDownloading,
      caretEmpty: !(actions.length || m.blurb || m.licenseNote || quant.length || isDownloading),
      heads: ModelTreeOptions.heads(pos),
      name: pos ? ModelTree.rowName(m) : (m.label || m.id),
      tags: CatalogModelRow._tags(m, isInstalled),
      sizeText: `~${sizeBytes ? ByteFormatter.bytes(sizeBytes) : '?'}`,
      actions,
      quant,
      dl: isDownloading ? DownloadDetail.blocks(dl) : [],
      blurb: CatalogModelRow._blurb(m),
    });
  }

  static kindLabel(m) {
    if (m.kind === 'edit') return 'edit';
    if (m.kind === 'video') return 'video';
    return m.supportsEdit ? 'generation + edit' : 'generation';
  }

  static _approxTotal(m) {
    return m.files ? Object.keys(m.files).reduce((s, k) => s + (m.files[k].approxBytes || 0), 0) : 0;
  }

  static _tags(m, isInstalled) {
    return [ModelRowParts.badge('kind', CatalogModelRow.kindLabel(m), m.kind === 'video' ? 'accent' : 'muted', 'Image category')]
      .concat(m.licenseNote ? [ModelRowParts.badge('nc', 'NC', 'warn', `NC = non-commercial license. ${m.licenseNote}`)] : [])
      .concat(CatalogModelRow.trainableTags(m))
      .concat(isInstalled ? [ModelRowParts.badge('installed', 'installed', 'ok')] : []);
  }

  static trainableTags(m) {
    if (!m.loraTrainable) return [];
    const title = `A LoRA can be trained for this model from your own pictures (${String(m.loraTrainable)}). Ask for it in chat.`;
    return [ModelRowParts.badge('trainable', 'LoRA trainable', 'accent', title)];
  }

  static _actions(m, isInstalled, isDownloading, dl) {
    const acts = CatalogModelRow.ACTS;
    if (isInstalled) return [];
    if (isDownloading) return [ModelRowParts.action('cancel', acts.cancel, 'Cancel', { tone: 'danger', target: m.id })];
    if (dl) return [ModelRowParts.action('download', '', 'Download', { tone: 'primary', disabled: true, title: 'Another download is in progress', target: m.id })];
    if (m.licenseNote) return [ModelRowParts.action('download', acts.downloadNc, 'Download (NC)', { tone: 'primary', target: m.id, note: m.licenseNote })];
    return [ModelRowParts.action('download', acts.download, 'Auto-download', { tone: 'primary', target: m.id })];
  }

  static _blurb(m) {
    const line = (key, text, cls = 'img-mrow-blurb') => ({ key, cls, text });
    return (m.blurb ? [line('blurb', m.blurb)] : [])
      .concat(m.minVramBytes ? [line('vram', `Needs about ${ByteFormatter.bytes(m.minVramBytes)} of graphics memory. Smaller cards fall back to slower streaming from system RAM.`)] : [])
      .concat(m.licenseNote ? [line('license', `NC (non-commercial): ${m.licenseNote}`, 'img-mrow-blurb img-license-note')] : []);
  }
}
