import ByteFormatter from '../format/ByteFormatter.js';
import ModelBrowserMarkup from '../model-browser/ModelBrowserMarkup.js';
import SearchText from '../models/SearchText.js';
import CivitaiResultRow from './CivitaiResultRow.js';

export default class HfImageResultRow {
  static NO_FILES = 'No checkpoint file (.safetensors or .gguf) in this repo. A diffusers folder layout cannot be installed here.';

  static INSTALLS = 'Its base installs here.';

  static FORMATS = Object.freeze({ gguf: 'GGUF', safetensors: 'SafeTensor' });

  static row(item, selectedId, installed) {
    return {
      key: item.repoId,
      itemId: item.repoId,
      selected: item.repoId === selectedId,
      installed: !!installed,
      thumbed: false,
      thumbUrl: '',
      name: item.repoId,
      marks: HfImageResultRow.marks(item, installed),
      facts: item.baseModel || '',
      dotShown: true,
      dotTone: item.installable ? 'green' : '',
      dotTitle: item.note || (item.installable ? HfImageResultRow.INSTALLS : ''),
      downloads: `↓ ${SearchText.count(item.downloads)}`,
      likes: `♥ ${SearchText.count(item.likes)}`,
    };
  }

  static marks(item, installed) {
    return [
      item.gated ? ModelBrowserMarkup.mark('gated', 'gated', 'ms-gated', 'Needs access granted on Hugging Face and a token') : null,
      item.adult ? ModelBrowserMarkup.mark('adult', 'adult', 'ms-gated', 'Marked not for all audiences on Hugging Face') : null,
      installed ? ModelBrowserMarkup.installedMark() : null,
    ].filter(Boolean);
  }

  static verdictText(variant) {
    if (!variant) return '';
    if (!variant.installable) return variant.reason || 'Not installable.';
    const size = variant.bytes ? ` · ${ByteFormatter.bytes(variant.bytes)}` : '';
    const format = HfImageResultRow.FORMATS[variant.format] ? ` ${HfImageResultRow.FORMATS[variant.format]}` : '';
    if (variant.catalog) return `Installs as ${variant.catalog.label} from the catalog, with the files it needs${size}${format}`;
    const base = CivitaiResultRow.BASE_LABELS[variant.baseType] || variant.baseType;
    const profile = variant.profile ? `, ${CivitaiResultRow.PROFILE_LABELS[variant.profile] || variant.profile}` : '';
    return `Installs as ${base}${profile}${size}${format}`;
  }

  static pane(detail, { index = 0, held = () => false, cardHtml = '' } = {}) {
    const variants = detail.variants || [];
    const variant = variants[index] || null;
    const pick = HfImageResultRow.pick(detail, variant);
    const lines = [variant && variant.catalog ? variant.catalog.licenseNote : null, detail.licenseNote || null].filter(Boolean);
    return {
      key: `ready:${detail.repoId}`,
      kind: 'ready',
      name: detail.repoId,
      pageUrl: detail.pageUrl,
      pageTitle: 'Open its Hugging Face page in a tab',
      facts: HfImageResultRow.facts(detail).map((text, at) => ({ key: String(at), text })),
      sampleStrips: [],
      pickTitle: variants.length > 1 ? 'File' : '',
      pickers: variant ? [HfImageResultRow.picker(variants, index, held)] : [],
      notes: variants.length ? [] : [{ key: 'none', text: HfImageResultRow.NO_FILES }],
      bars: pick ? [HfImageResultRow.bar(variant, pick)] : [],
      lines: lines.map((text, at) => ({ key: String(at), text })),
      cardTitle: 'Model card',
      cardHtml,
    };
  }

  static facts(detail) {
    return [
      detail.baseModel || null,
      `${SearchText.count(detail.downloads)} downloads`,
      `${SearchText.count(detail.likes)} likes`,
      detail.gated ? 'gated' : null,
      detail.adult ? 'adult' : null,
    ].filter(Boolean);
  }

  static picker(variants, index, held) {
    const variant = variants[index];
    return {
      key: 'file',
      kind: variants.length > 1 ? 'choice' : 'single',
      value: String(index),
      options: variants.map((candidate, at) => ({ value: String(at), label: HfImageResultRow.optionLabel(candidate, held(candidate)) })),
      fitBadge: variant.installable ? 'green' : 'red',
      fitLabel: HfImageResultRow.verdictText(variant),
    };
  }

  static optionLabel(variant, isHeld) {
    return `${variant.stem} · ${ByteFormatter.bytes(variant.bytes)}${isHeld ? ' · downloaded' : ''}`;
  }

  static bar(variant, pick) {
    return {
      key: `bar:${variant.path}`,
      name: variant.file,
      sizeText: variant.bytes ? ` · ${ByteFormatter.bytes(variant.bytes)}` : '',
      detail: variant.catalog ? '' : CivitaiResultRow.settingsText(variant.defaults),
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

  static pick(detail, variant) {
    if (!variant || !variant.installable) return null;
    return {
      key: `${detail.repoId}:${variant.path}`,
      repoId: detail.repoId,
      pageUrl: detail.pageUrl,
      path: variant.path,
      file: variant.file,
      name: variant.label,
      catalog: variant.catalog ? { id: variant.catalog.id, quant: variant.catalog.quant } : null,
      go: 'Install',
      done: 'Installed',
      note: variant.catalog ? '' : 'It starts with the settings of its base; its Tune dialog changes them.',
    };
  }

  static status(count, query, hidden, days = 0) {
    if (!count) return { statusText: days ? `No matches published in the last ${days} days.` : 'No matches.', hiddenText: '', hiddenTitle: null };
    const h = hidden || {};
    const reasons = [
      h.addOns ? `${h.addOns} LoRAs and other add-ons` : null,
      h.notInstallable ? `${h.notInstallable} that cannot be installed here` : null,
    ].filter(Boolean);
    const total = (Number(h.addOns) || 0) + (Number(h.notInstallable) || 0);
    const words = `${count}${query ? ' matches' : ' repos'}`;
    if (!total) return { statusText: words, hiddenText: '', hiddenTitle: null };
    return { statusText: `${words} · `, hiddenText: `${total} hidden`, hiddenTitle: reasons.join(', ') };
  }
}
