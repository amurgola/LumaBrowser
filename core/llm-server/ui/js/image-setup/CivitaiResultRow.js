import ByteFormatter from '../format/ByteFormatter.js';

export default class CivitaiResultRow {
  static BASE_LABELS = {
    'sd-1-5': 'SD 1.5', sdxl: 'SDXL', flux: 'Flux', 'qwen-image-edit': 'Qwen-Image-Edit', 'qwen-image-2-1': 'Qwen-Image 2.1', anima: 'Anima',
  };

  static PROFILE_LABELS = {
    'sdxl-illustrious': 'Illustrious / NoobAI tags', 'sdxl-pony': 'Pony score tags', 'sdxl-photo': 'photoreal prose', 'sdxl-generic': 'SDXL generic', 'sd-1-5-generic': 'SD 1.5 generic',
  };

  static row(item, index, selectedId) {
    const newest = (item.versions || [])[0] || null;
    return {
      key: `${index}:${item.modelId}`,
      modelId: item.modelId,
      selected: item.modelId === selectedId,
      thumbUrl: item.thumbnail ? item.thumbnail.url : '',
      name: item.name,
      tags: CivitaiResultRow.tags(item),
      hasDot: !!newest,
      dotGreen: !!(newest && newest.installable),
      dotTitle: newest ? CivitaiResultRow.verdictText(newest) : '',
      facts: [newest && newest.baseModel ? newest.baseModel : null, item.creator ? `by ${item.creator}` : null].filter(Boolean).join(' · '),
      downloads: `↓ ${CivitaiResultRow.count(item.downloads)}`,
      likes: `♥ ${CivitaiResultRow.count(item.likes)}`,
    };
  }

  static tags(item) {
    const tags = [];
    if (item.type && item.type !== 'Checkpoint') tags.push({ text: item.type, title: null });
    if (item.nsfw) tags.push({ text: 'adult', title: 'Adult-rated on CivitAI' });
    return tags;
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

  static pane(d, { busy = false, lora = null, pageHtml = '' } = {}) {
    const v = d.version || {};
    const facts = [
      d.type && d.type !== 'Checkpoint' ? d.type : null,
      v.baseModel || null,
      d.creator ? `by ${d.creator}` : null,
      `${CivitaiResultRow.count(d.downloads)} downloads`,
      `${CivitaiResultRow.count(d.likes)} likes`,
      d.nsfw ? 'adult' : null,
    ].filter(Boolean);
    const images = d.images || [];
    const lines = [
      d.trainedWords && d.trainedWords.length ? `Trigger words: ${d.trainedWords.join(', ')}` : null,
      d.licenseNote || null,
    ].filter(Boolean);
    return {
      key: `${d.modelId}:${d.versionId}`,
      kind: 'ready',
      modelId: d.modelId,
      name: d.name,
      pageUrl: d.pageUrl,
      facts: facts.map((text) => ({ text })),
      sampleStrips: images.length ? [{ images: images.map((img) => ({ url: img.url })) }] : [],
      versionValue: String(d.versionId),
      versionOptions: (d.versions || []).map((o) => ({ value: String(o.versionId), label: CivitaiResultRow.versionLabel(o) })),
      installable: !!v.installable,
      verdict: CivitaiResultRow.verdictText(v),
      bars: v.installable ? [v.loraBase ? CivitaiResultRow.loraBar(d, busy, lora || {}) : CivitaiResultRow.installBar(d, busy)] : [],
      lines: lines.map((text) => ({ text })),
      pageHtml,
    };
  }

  static installBar(d, busy) {
    const settings = CivitaiResultRow.settingsText(d.defaults);
    return {
      ...CivitaiResultRow._barFile(d),
      settings: settings ? [{ text: settings }] : [],
      label: 'Install',
      disabled: !!busy,
      kind: null,
      note: busy ? 'Another download is running; install when it finishes.' : 'Settings are refined from the model page and sample images during the install.',
    };
  }

  static loraBar(d, busy, { inLibrary = false, fits = [] }) {
    return {
      ...CivitaiResultRow._barFile(d),
      settings: [],
      label: inLibrary ? 'In library' : 'Add to library',
      disabled: !!(busy || inLibrary),
      kind: 'lora',
      note: CivitaiResultRow.loraNote(d.version.loraBase, { busy, inLibrary, fits }),
    };
  }

  static _barFile(d) {
    const file = (d.version && d.version.file) || {};
    return {
      fileName: file.name || d.label,
      sizeText: file.bytes ? ` · ${ByteFormatter.bytes(file.bytes)}` : '',
      modelId: d.modelId,
      versionId: d.versionId,
      fileId: d.fileId || null,
    };
  }

  static loraNote(loraBase, { busy, inLibrary, fits }) {
    if (busy && !inLibrary) return 'Another download is running; add it when that finishes.';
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
