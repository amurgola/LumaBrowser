class ModelCardSampler {
  static NUMBER = '(-?\\d+(?:\\.\\d+)?)';
  static GAP = '[\\s:=`*|"\'~>(]{0,12}';

  static FIELDS = Object.freeze([
    { field: 'temperature', names: 'temperature|temp', min: 0.05, max: 2 },
    { field: 'topP', names: 'top[_\\- ]?p', min: 0.01, max: 1 },
    { field: 'topK', names: 'top[_\\- ]?k', min: 0, max: 1000, integer: true },
    { field: 'minP', names: 'min[_\\- ]?p', min: 0, max: 1 },
    { field: 'repeatPenalty', names: 'rep(?:etition|eat)?[_\\- ]?pen(?:alty)?', min: 0.5, max: 2 },
    { field: 'presencePenalty', names: 'presence[_\\- ]?penalty', min: -2, max: 2 },
  ]);
  static MENTION_REACH = 80;
  static PASSAGE_BEFORE = 240;
  static PASSAGE_AFTER = 320;
  static MAX_PASSAGE_CHARS = 6000;

  static plain(card) {
    return String(card || '')
      .replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n/, ' ')
      .replace(/<(style|script)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#61;|&equals;/gi, '=')
      .replace(/\s+/g, ' ');
  }

  static fromCard(card) {
    const text = ModelCardSampler.plain(card);
    const out = {};
    for (const f of ModelCardSampler.FIELDS) {
      const re = new RegExp('(?<![A-Za-z0-9_])(?:' + f.names + ')(?![A-Za-z0-9])' + ModelCardSampler.GAP + ModelCardSampler.NUMBER + '(?!\\d|\\.\\d|%)', 'gi');
      const seen = new Set();
      for (const m of text.matchAll(re)) {
        const value = ModelCardSampler._valid(f, Number(m[1]));
        if (value !== null) seen.add(value);
      }
      if (seen.size === 1) out[f.field] = Array.from(seen)[0];
    }
    return out;
  }

  static unsettled(card) {
    const settled = ModelCardSampler.fromCard(card);
    const text = ModelCardSampler.plain(card);
    return ModelCardSampler.FIELDS
      .filter((f) => settled[f.field] === undefined && ModelCardSampler._mentions(f, text).length > 0)
      .map((f) => f.field);
  }

  static passages(card) {
    const text = ModelCardSampler.plain(card);
    const starts = ModelCardSampler.FIELDS.flatMap((f) => ModelCardSampler._mentions(f, text)).sort((a, b) => a - b);
    const spans = [];
    for (const at of starts) {
      const from = Math.max(0, at - ModelCardSampler.PASSAGE_BEFORE);
      const last = spans[spans.length - 1];
      if (last && from <= last.to) last.to = at + ModelCardSampler.PASSAGE_AFTER;
      else spans.push({ from, to: at + ModelCardSampler.PASSAGE_AFTER });
    }
    return spans.map((span) => text.slice(span.from, span.to).trim()).join('\n...\n').slice(0, ModelCardSampler.MAX_PASSAGE_CHARS);
  }

  static _mentions(f, text) {
    const re = new RegExp('(?<![A-Za-z0-9_])(?:' + f.names + ')(?![A-Za-z0-9])(?=[^]{0,' + ModelCardSampler.MENTION_REACH + '}?\\d)', 'gi');
    return Array.from(text.matchAll(re), (m) => m.index);
  }

  static fromGenerationConfig(config) {
    let cfg = config;
    if (typeof cfg === 'string') { try { cfg = JSON.parse(cfg); } catch (_) { return {}; } }
    if (!cfg || typeof cfg !== 'object' || cfg.do_sample === false) return {};
    const keys = { temperature: 'temperature', topP: 'top_p', topK: 'top_k', minP: 'min_p', repeatPenalty: 'repetition_penalty', presencePenalty: 'presence_penalty' };
    const out = {};
    for (const f of ModelCardSampler.FIELDS) {
      const raw = cfg[keys[f.field]];
      if (typeof raw !== 'number') continue;
      const value = ModelCardSampler._valid(f, raw);
      if (value !== null) out[f.field] = value;
    }
    return out;
  }

  static baseModels(card) {
    const fm = (String(card || '').match(/^﻿?---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
    const block = (fm.match(/^base_model:[ \t]*(.*(?:\r?\n[ \t]*-[ \t]*.+)*)/m) || [])[1] || '';
    const ids = [];
    for (const m of block.matchAll(/[A-Za-z0-9][\w.\-]*\/[\w.\-]+/g)) if (!ids.includes(m[0])) ids.push(m[0]);
    return ids;
  }

  static isRepackaging(card, repoId = '') {
    const fm = (String(card || '').match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/) || [])[1] || '';
    const relation = ((fm.match(/^base_model_relation:[ \t]*["']?([A-Za-z_]+)/m) || [])[1] || '').toLowerCase();
    if (relation) return relation === 'quantized';
    return /(?:^|[-_.\/])(?:gguf|mlx|exl[23]|awq|gptq|i?matrix|basalt)(?:$|[-_.])/i.test(String(repoId));
  }

  static _valid(f, n) {
    if (!Number.isFinite(n) || n < f.min || n > f.max) return null;
    if (f.integer) return Number.isInteger(n) ? n : null;
    return Math.round(n * 1000) / 1000;
  }
}

module.exports = ModelCardSampler;
