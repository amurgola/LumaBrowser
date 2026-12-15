import SearchText from './SearchText.js';

export default class ModelSearchRow {
  static row(model, selected) {
    const fit = model.fit || null;
    const facts = ModelSearchRow.facts(model);
    return {
      key: model.repoId,
      repoId: model.repoId,
      selected: !!selected,
      gatedMarks: model.gated ? [{ key: 'gated' }] : [],
      facts,
      fitBadge: facts && fit ? (fit.badge || 'green') : '',
      fitTitle: facts && fit ? SearchText.fitLabel(fit) : null,
      downloads: '↓ ' + SearchText.count(model.downloads),
      likes: '♥ ' + SearchText.count(model.likes),
    };
  }

  static facts(model) {
    return [
      model.paramsB ? ModelSearchRow.params(model.paramsB) : null,
      model.maxContext ? Math.round(model.maxContext / 1024) + 'K' : null,
      model.architecture || null,
    ].filter(Boolean).join(' · ');
  }

  static params(paramsB) {
    const n = Number(paramsB) || 0;
    if (n >= 10) return Math.round(n) + 'B';
    return n.toFixed(1).replace(/\.0$/, '') + 'B';
  }

  static status(count, query, hidden) {
    if (!count) return { statusText: 'No matches.', hiddenText: '', hiddenTitle: null };
    const h = hidden || {};
    const reasons = [
      h.notChat ? h.notChat + ' not chat models' : null,
      h.tooBig ? h.tooBig + ' too big for this PC' : null,
    ].filter(Boolean);
    const total = (Number(h.notChat) || 0) + (Number(h.tooBig) || 0);
    const words = count + (query ? ' matches' : ' models');
    if (!total) return { statusText: words, hiddenText: '', hiddenTitle: null };
    return { statusText: words + ' · ', hiddenText: total + ' hidden', hiddenTitle: reasons.join(', ') };
  }
}
