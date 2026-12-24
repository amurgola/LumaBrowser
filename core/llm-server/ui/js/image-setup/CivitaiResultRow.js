import ByteFormatter from '../format/ByteFormatter.js';
import ModelBrowserMarkup from '../model-browser/ModelBrowserMarkup.js';

export default class CivitaiResultRow {
  static BASE_LABELS = {
    'sd-1-5': 'SD 1.5', sdxl: 'SDXL', flux: 'Flux', 'qwen-image-edit': 'Qwen-Image-Edit', 'qwen-image-2-1': 'Qwen-Image 2.1', anima: 'Anima',
  };

  static PROFILE_LABELS = {
    'sdxl-illustrious': 'Illustrious / NoobAI tags', 'sdxl-pony': 'Pony score tags', 'sdxl-photo': 'photoreal prose', 'sdxl-generic': 'SDXL generic', 'sd-1-5-generic': 'SD 1.5 generic',
  };

  static row(item, index, selectedId, held = new Set()) {
    const newest = (item.versions || [])[0] || null;
    const installed = (item.versions || []).some((version) => held.has(version.versionId));
    return {
      key: `${index}:${item.modelId}`,
      itemId: item.modelId,
      selected: item.modelId === selectedId,
      installed,
      thumbed: true,
      thumbUrl: item.thumbnail ? item.thumbnail.url : '',
      name: item.name,
      marks: CivitaiResultRow.marks(item, installed),
      facts: [newest && newest.baseModel ? newest.baseModel : null, item.creator ? `by ${item.creator}` : null].filter(Boolean).join(' · '),
      dotShown: !!newest,
      dotTone: newest && newest.installable ? 'green' : '',
      dotTitle: newest ? CivitaiResultRow.verdictText(newest) : '',
      downloads: `↓ ${CivitaiResultRow.count(item.downloads)}`,
      likes: `♥ ${CivitaiResultRow.count(item.likes)}`,
    };
  }

  static marks(item, installed) {
    return [
      item.type && item.type !== 'Checkpoint' ? ModelBrowserMarkup.mark('type', item.type, 'ms-gated') : null,
      item.nsfw ? ModelBrowserMarkup.mark('adult', 'adult', 'ms-gated', 'Adult-rated on CivitAI') : null,
      installed ? ModelBrowserMarkup.installedMark() : null,
    ].filter(Boolean);
  }

  static versionLabel(v) {
    const base = v.baseModel || 'unknown base';
    return v.name ? `${v.name} · ${base}` : base;
  }

  static verdictText(v) {
    if (!v) return '';
    if (!v.installable) return v.reason || 'Not installable.';
    const size = v.file && v.file.bytes ? ` · ${ByteFormatter.bytes(v.file.bytes)}` : '';
    const fmt = v.file && v.file.format ? ` ${v.file.format}` : '';
    const early = v.earlyAccess ? ' · early access (needs an API key)' : '';
    if (v.loraBase) return `Adds to the LoRA library for ${v.loraBase.label} models${size}${fmt}${early}`;
    const base = CivitaiResultRow.BASE_LABELS[v.baseType] || v.baseType;
    const profile = v.profile ? `, ${CivitaiResultRow.PROFILE_LABELS[v.profile] || v.profile}` : '';
    return `Installs as ${base}${profile}${size}${fmt}${early}`;
  }

  static pane(d, { lora = null, pageHtml = '', held = new Set() } = {}) {
    const v = d.version || {};
    const pick = CivitaiResultRow.pick(d, { lora });
    const facts = [
      d.type && d.type !== 'Checkpoint' ? d.type : null,
      v.baseModel || null,
      d.creator ? `by ${d.creator}` : null,
      `${CivitaiResultRow.count(d.downloads)} downloads`,
      `${CivitaiResultRow.count(d.likes)} likes`,
      d.nsfw ? 'adult' : null,
    ].filter(Boolean);
    const images = d.images || [];
    const versions = d.versions || [];
    const lines = [
      d.trainedWords && d.trainedWords.length ? `Trigger words: ${d.trainedWords.join(', ')}` : null,
      d.licenseNote || null,
    ].filter(Boolean);
    return {
      key: `${d.modelId}:${d.versionId}`,
      kind: 'ready',
      name: d.name,
      pageUrl: d.pageUrl,
      pageTitle: 'Open on CivitAI',
      facts: facts.map((text, index) => ({ key: String(index), text })),
      sampleStrips: images.length ? [{ key: 'samples', images: images.map((img, index) => ({ key: String(index), url: img.url })) }] : [],
      pickTitle: versions.length > 1 ? 'Version' : '',
      pickers: [{
        key: 'version',
        kind: versions.length > 1 ? 'choice' : 'single',
        value: String(d.versionId),
        options: versions.map((o) => ({ value: String(o.versionId), label: CivitaiResultRow.versionLabel(o) + (held.has(o.versionId) ? ' · downloaded' : '') })),
        fitBadge: v.installable ? 'green' : 'red',
        fitLabel: CivitaiResultRow.verdictText(v),
      }],
      notes: [],
      bars: pick ? [CivitaiResultRow.bar(d, pick)] : [],
      lines: lines.map((text, index) => ({ key: String(index), text })),
      cardTitle: 'Model page',
      cardHtml: pageHtml,
    };
  }

  static bar(d, pick) {
    const file = (d.version && d.version.file) || {};
    return {
      key: `bar:${d.versionId}`,
      name: file.name || d.label,
      sizeText: file.bytes ? ` · ${ByteFormatter.bytes(file.bytes)}` : '',
      detail: d.version.loraBase ? '' : CivitaiResultRow.settingsText(d.defaults),
      goLabel: pick.go,
      goDisabled: false,
      running: false,
      percent: 0,
      indeterminate: false,
      subText: '',
      cancelLabel: 'Cancel',
      cancelDisabled: false,
      messages: [],
      note: pick.note,
    };
  }

  static pick(d, { lora = null } = {}) {
    const v = d.version || {};
    if (!v.installable) return null;
    const ids = { modelId: d.modelId, versionId: d.versionId, fileId: d.fileId || null, name: d.name };
    if (v.loraBase) return { ...ids, lora: true, go: 'Add to library', done: 'In library', note: CivitaiResultRow.loraNote(v.loraBase, (lora && lora.fits) || []) };
    return { ...ids, lora: false, go: 'Install', done: 'Installed', note: 'Settings are refined from the model page and sample images during the install.' };
  }

  static loraNote(loraBase, fits) {
    const where = fits.length
      ? `Fits ${fits.slice(0, 3).join(', ')}${fits.length > 3 ? ` and ${fits.length - 3} more` : ''}.`
      : `No ${loraBase.label} model is installed yet.`;
    return `${where} Attach it from a model's LoRAs / speed dialog.`;
  }

  static settingsText(defaults) {
    const d = defaults || {};
    const parts = [
      d.width && d.height ? `${d.width}x${d.height}` : null,
      d.steps ? `${d.steps} steps` : null,
      d.cfgScale != null ? `cfg ${d.cfgScale}` : null,
      d.sampler ? `${d.sampler}${d.scheduler ? ` / ${d.scheduler}` : ''}` : null,
    ].filter(Boolean);
    return parts.length ? `starts at ${parts.join(' · ')}` : '';
  }

  static statusText(count, query) {
    if (!count) return 'No models matched.';
    return `${count}${query ? ' matches' : ' models'}`;
  }

  static count(n) {
    const v = Number(n) || 0;
    if (v >= 1000000) return `${(v / 1000000).toFixed(1)}M`;
    if (v >= 1000) return `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}k`;
    return String(v);
  }
}
