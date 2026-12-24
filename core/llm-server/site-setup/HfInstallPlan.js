const FreeSpaceGuard = require('../../shared/download/FreeSpaceGuard');
const ByteLadder = require('../../shared/format/ByteLadder');

class HfInstallPlan {
  static NAME_SUFFIX = /[-_ .]+gguf$/i;

  static COMPANION_STEPS = Object.freeze({
    mmproj: (c, size) => `Download the vision projector ${c.file} (${size}) that comes with it, so the model can read images.`,
    mtp: (c, size) => `Download the draft head ${c.file} (${size}) that comes with it, so replies are drafted ahead and arrive faster.`,
    drafter: (c, size) => `Download the ${c.label} drafter ${c.file} (${size}) from ${c.repo}, which speeds up replies.`,
  });

  static build({ facts, destDir, freeBytes, hasToken }) {
    const { info, variant } = facts;
    const name = HfInstallPlan.displayName(info);
    return {
      label: `Install ${name}`,
      summary: `Installs ${name} from ${info.repoId} as a local chat model: ${variant.quant}, ${HfInstallPlan._size(variant.approxBytes)}.`,
      steps: HfInstallPlan._steps(facts, destDir),
      warnings: HfInstallPlan._warnings(facts, destDir, freeBytes, hasToken),
    };
  }

  static displayName(info) {
    const name = String((info && info.name) || (info && info.repoId) || '').split('/').pop();
    return name.replace(HfInstallPlan.NAME_SUFFIX, '') || name;
  }

  static _steps({ variant, reason, companions }, destDir) {
    const downloads = companions.downloads || [];
    return [
      `Download ${variant.file} (${variant.quant}, ${HfInstallPlan._size(variant.approxBytes)}${HfInstallPlan._parts(variant)}): ${reason}${HfInstallPlan._fitText(variant.fit)}.`,
      ...downloads.map((c) => HfInstallPlan._companionStep(c)).filter(Boolean),
      `Save ${downloads.length ? 'them' : 'it'} in ${destDir}.`,
      'Fill in the sampler settings the model card recommends (temperature, top-p and the like), leaving any you set yourself for this model.',
      'Open the LLM tab at Models directory on this model, where you can rename it and choose its framework and drafter. The model is not loaded.',
    ];
  }

  static _companionStep(companion) {
    const step = HfInstallPlan.COMPANION_STEPS[companion.kind];
    return step ? step(companion, HfInstallPlan._size(companion.approxBytes)) : null;
  }

  static _warnings({ info, hardware, variant, companions }, destDir, freeBytes, hasToken) {
    const warnings = [];
    if (!hardware) warnings.push('This PC has not been measured yet, so the file was picked without a fit check. Opening the LLM tab measures it.');
    else if (variant.fit && variant.fit.tier === 'too-big') warnings.push(`${variant.quant} is too large for this PC (${variant.fit.label}): it would not load.`);
    const need = HfInstallPlan.totalBytes(variant, companions);
    if (Number.isFinite(freeBytes) && freeBytes < need + FreeSpaceGuard.FLOOR_BYTES) {
      warnings.push(`Not enough free space in ${destDir}: the download needs about ${HfInstallPlan._size(need)} and ${HfInstallPlan._size(freeBytes)} is free.`);
    }
    if (info.gated && !hasToken) {
      warnings.push('This repository is gated: Hugging Face only hands its files to a token with access (HF_TOKEN), and none is set, so the download would be refused.');
    }
    return warnings;
  }

  static totalBytes(variant, companions) {
    const extras = ((companions && companions.downloads) || []).reduce((sum, c) => sum + (Number(c.approxBytes) || 0), 0);
    return (Number(variant.approxBytes) || 0) + extras;
  }

  static _fitText(fit) {
    if (!fit || !fit.label) return '';
    return ` (${fit.label}${fit.speedLabel ? `, ${fit.speedLabel}` : ''})`;
  }

  static _parts(variant) {
    return variant.sharded && Array.isArray(variant.partUrls) ? `, in ${variant.partUrls.length} parts` : '';
  }

  static _size(bytes) {
    return ByteLadder.format(bytes, { zero: '0 B' });
  }
}

module.exports = HfInstallPlan;
