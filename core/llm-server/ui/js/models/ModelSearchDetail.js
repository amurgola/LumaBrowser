import ByteFormatter from '../format/ByteFormatter.js';
import ReadmeRenderer from './ReadmeRenderer.js';
import SearchText from './SearchText.js';

export default class ModelSearchDetail {
  static NO_VARIANTS = Object.freeze({
    gguf: 'No recognised GGUF quants in this repo.',
    mlx: 'No MLX weights found in this repo.',
  });

  static NO_PACKS = 'No packs of this kind found in this repo.';

  constructor(search) {
    this._search = search;
    this._info = null;
  }

  pane(info, readme, file, format) {
    this._info = info;
    const variants = info.variants || [];
    const index = ModelSearchDetail._defaultIndex(info, variants, file);
    const pane = {
      key: 'ready:' + info.repoId,
      kind: 'ready',
      name: info.repoId,
      pageUrl: 'https://huggingface.co/' + info.repoId,
      pageTitle: 'Open its Hugging Face page in a tab',
      facts: ModelSearchDetail._facts(info),
      sampleStrips: [],
      pickTitle: variants.length > 1 ? (info.extension ? 'Pack' : 'Quantization') : '',
      pickers: ModelSearchDetail._pickers(variants, index),
      notes: variants.length ? [] : [{ key: 'none', text: ModelSearchDetail.NO_VARIANTS[format] || ModelSearchDetail.NO_PACKS }],
      bars: [],
      lines: [],
      cardTitle: 'Model card',
      cardHtml: ReadmeRenderer.render(readme, { repoId: info.repoId }),
    };
    this._apply(pane, index);
    return pane;
  }

  static _pickers(variants, index) {
    if (variants.length > 1) return [{ key: 'quant', kind: 'choice', value: String(index), options: ModelSearchDetail._options(variants), fitBadge: '', fitLabel: '' }];
    return variants.length && variants[0].fit ? [{ key: 'quant', kind: 'single', fitBadge: '', fitLabel: '' }] : [];
  }

  pickQuant(index) {
    const pane = this._search.livePane();
    const state = this._search.state;
    if (!pane || !state) return;
    this._apply(pane, index);
    this._search.syncDownload();
  }

  static _defaultIndex(info, variants, file = null) {
    const name = file ? String(file).split('/').pop() : '';
    const pasted = name ? variants.findIndex((v) => v.file === name || (v.parts || []).some((part) => part.file === name)) : -1;
    if (pasted >= 0) return pasted;
    if (info.extension) return 0;
    return info.recommended && variants[info.recommended.index] ? info.recommended.index : 0;
  }

  static selection(info, v) {
    return {
      repoId: info.repoId, url: v.url, file: v.file, quant: v.quant,
      approxBytes: v.approxBytes, mlx: !!v.mlx, installedPath: v.installedPath || null,
      parts: (v.sharded && Array.isArray(v.partUrls) && v.partUrls.length > 1) ? v.partUrls.map((u) => ({ url: u })) : null,
    };
  }

  static bar(sel) {
    return {
      key: 'bar:' + sel.file,
      name: sel.quant,
      sizeText: ' · ' + ByteFormatter.gb(sel.approxBytes) + (sel.parts ? ' · ' + sel.parts.length + ' parts' : ''),
      detail: sel.file,
      goLabel: 'Download',
      goDisabled: false,
      running: false,
      percent: 0,
      indeterminate: false,
      subText: '',
      cancelLabel: 'Cancel',
      cancelDisabled: false,
      messages: [],
      note: '',
    };
  }

  _apply(pane, index) {
    const state = this._search.state;
    const variant = ((this._info && this._info.variants) || [])[index];
    const sel = variant ? ModelSearchDetail.selection(this._info, variant) : null;
    if (state) state.sel = sel;
    const picker = pane.pickers[0];
    if (picker && variant) {
      const fit = variant.fit || null;
      Object.assign(picker, { value: String(index), fitBadge: fit ? (fit.badge || 'green') : '', fitLabel: fit ? SearchText.fitLabel(fit) : '' });
    }
    pane.bars = sel ? [ModelSearchDetail.bar(sel)] : [];
  }

  static _options(variants) {
    return variants.map((v, i) => ({ value: String(i), label: `${v.quant} · ${ByteFormatter.gb(v.approxBytes)}${v.installedPath ? ' · downloaded' : ''}${ModelSearchDetail._variantNote(v)}` }));
  }

  static _variantNote(v) {
    return (v.sharded && v.partUrls ? ': ' + v.partUrls.length + ' parts' : '')
      + (v.fit && v.fit.label ? ': ' + v.fit.label : '')
      + (v.fit && v.fit.speedLabel ? ' · ' + v.fit.speedLabel : '');
  }

  static _facts(info) {
    return [
      info.paramsB ? info.paramsB.toFixed(1).replace(/\.0$/, '') + 'B params' : null,
      info.maxContext ? (info.maxContext / 1024).toFixed(0) + 'K context' : null,
      info.architecture || null,
    ].filter(Boolean).map((text, index) => ({ key: String(index), text }));
  }
}
