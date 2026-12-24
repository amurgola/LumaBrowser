const path = require('path');
const FreeSpaceGuard = require('../../shared/download/FreeSpaceGuard');
const ImportBases = require('../ipc/ImportBases');
const ImagePromptProfiles = require('../prompt/ImagePromptProfiles');
const ByteLadder = require('../../shared/format/ByteLadder');

class CivitaiSetupPlan {
  static BASE_LABELS = Object.freeze({
    'sd-1-5': 'SD 1.5', sdxl: 'SDXL', flux: 'Flux', 'qwen-image-edit': 'Qwen-Image-Edit', 'qwen-image-2-1': 'Qwen-Image 2.1', anima: 'Anima',
  });

  static NO_KEY = 'This version is in early access on CivitAI, so the download needs your CivitAI API key, and none is set. '
    + 'Add it under Image setup > Browse CivitAI > API key, then start again.';

  static build(preview, facts) {
    return preview.version.loraBase ? CivitaiSetupPlan._lora(preview, facts) : CivitaiSetupPlan._checkpoint(preview, facts);
  }

  static fittingModels(preview, installed) {
    const families = (preview.version.loraBase && preview.version.loraBase.families) || [];
    return (installed || []).filter((model) => families.includes(model.family));
  }

  static _checkpoint(preview, facts) {
    const { version } = preview;
    const target = path.join(facts.modelsDir, facts.targetId);
    return {
      label: `Install ${preview.label}`,
      summary: `Installs ${preview.label} as an image model on this PC, with generation settings taken from this page.`,
      steps: [
        CivitaiSetupPlan._download(preview),
        CivitaiSetupPlan._baseMeaning(version),
        `Save it in ${target}.`,
        'Derive its starting settings (steps, CFG, sampler, size and prompt profile) from this page and the generation data of its sample images.',
        'Open Image setup at the new model, so you can check and change those settings.',
      ],
      warnings: [
        facts.companionError || '',
        ...CivitaiSetupPlan._common(preview, facts, facts.modelsDir),
      ],
    };
  }

  static _lora(preview, facts) {
    const base = preview.version.loraBase;
    const fits = CivitaiSetupPlan.fittingModels(preview, facts.installed);
    const names = fits.map((model) => model.label);
    return {
      label: `Add ${preview.label} to LoRAs`,
      summary: `Adds the ${preview.label} LoRA (${preview.version.baseModel || base.label}) to the LoRA library on this PC`
        + (names.length ? `, where ${CivitaiSetupPlan._list(names)} can use it.` : '.'),
      steps: [
        CivitaiSetupPlan._download(preview),
        `File it in the LoRA library (${facts.loraDir}) with the ${base.label} LoRAs.`,
        names.length
          ? `Open Image setup at ${names[0]} with its LoRAs, so you can attach it.`
          : 'Open Image setup at the image models.',
      ],
      warnings: [
        names.length ? '' : `No ${base.label} image model is installed yet, so nothing can use this LoRA until one is.`,
        ...CivitaiSetupPlan._common(preview, facts, facts.loraDir),
      ],
    };
  }

  static _download({ version }) {
    const file = version.file || {};
    const size = file.bytes ? `, ${ByteLadder.format(file.bytes)}` : '';
    return `Download version "${version.name || version.versionId}" from CivitAI: ${file.name || 'its model file'}${size}.`;
  }

  static _baseMeaning(version) {
    const base = ImportBases.get(version.baseType) || {};
    const label = CivitaiSetupPlan.BASE_LABELS[version.baseType] || version.baseType;
    const defaults = base.defaults || {};
    const size = defaults.width && defaults.height ? `${defaults.width} x ${defaults.height} pictures` : '';
    const vram = base.minVramBytes ? `about ${ByteLadder.gb(base.minVramBytes)} of graphics memory` : '';
    const profile = ImagePromptProfiles.getProfile(version.profile);
    const runs = [size, vram].filter(Boolean).join(', ');
    return `Install it as a checkpoint for ${version.baseModel}, which runs on the ${label} base here${runs ? ` (${runs})` : ''}`
      + (profile ? ` with the "${profile.label}" prompt style.` : '.');
  }

  static _common(preview, facts, dir) {
    return [
      CivitaiSetupPlan._space(preview, facts, dir),
      preview.version.earlyAccess && !facts.hasToken ? CivitaiSetupPlan.NO_KEY : '',
      preview.licenseNote || '',
    ];
  }

  static _space({ version }, { freeBytes }, dir) {
    const bytes = version.file && version.file.bytes;
    if (!bytes || !Number.isFinite(freeBytes) || freeBytes >= bytes + FreeSpaceGuard.FLOOR_BYTES) return '';
    return `Not enough free space: the drive of ${dir} has ${ByteLadder.format(freeBytes, { zero: '0 B' })} free, and the file needs `
      + `${ByteLadder.format(bytes, { zero: '0 B' })} plus ${ByteLadder.format(FreeSpaceGuard.FLOOR_BYTES)} to spare. The download will be refused.`;
  }

  static _list(names) {
    if (names.length <= 2) return names.join(' and ');
    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  }
}

module.exports = CivitaiSetupPlan;
