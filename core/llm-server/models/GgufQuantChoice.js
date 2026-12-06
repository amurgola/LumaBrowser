class GgufQuantChoice {
  static REASONS = Object.freeze({
    file: 'the page shows this file',
    fits: 'the largest quant that fits your GPU',
    tight: 'no quant fits your GPU with room to spare; this is the largest tight fit',
    spill: 'no quant fits your GPU; this is the largest that runs with system RAM',
    unknown: 'this PC has not been measured yet, so this is the smallest quant',
    tooBig: 'no quant fits this PC; this is the smallest',
  });

  static PREFERRED_TIERS = ['fits', 'tight', 'spill'];

  static defaultIndex(variants) {
    return GgufQuantChoice.choose(variants).index;
  }

  static choose(variants) {
    const list = Array.isArray(variants) ? variants : [];
    for (const tier of GgufQuantChoice.PREFERRED_TIERS) {
      const index = GgufQuantChoice._extreme(list, (v) => v.fit && v.fit.tier === tier, 1);
      if (index >= 0) return { index, reason: GgufQuantChoice.REASONS[tier] };
    }
    const measured = list.some((v) => v && v.fit);
    const smallest = GgufQuantChoice._extreme(list, () => true, -1);
    return { index: Math.max(0, smallest), reason: measured ? GgufQuantChoice.REASONS.tooBig : GgufQuantChoice.REASONS.unknown };
  }

  static _extreme(variants, predicate, direction) {
    let index = -1;
    let best = null;
    variants.forEach((v, i) => {
      if (!v || !predicate(v)) return;
      const bytes = Number(v.approxBytes) || 0;
      if (best === null || (bytes - best) * direction > 0) { best = bytes; index = i; }
    });
    return index;
  }
}

module.exports = GgufQuantChoice;
