import ByteFormatter from '../format/ByteFormatter.js';

export default class ModelRowParts {
  static row(fields) {
    return {
      key: '',
      expanded: false,
      caretEmpty: false,
      heads: [],
      name: '',
      renameable: false,
      renaming: false,
      renameDraft: '',
      renameBusy: false,
      renameCurrent: '',
      tags: [],
      sizeText: '',
      meta: [],
      ctxFit: [],
      fits: [],
      tuned: [],
      quant: [],
      dl: [],
      blurb: [],
      shards: [],
      actions: [],
      ...fields,
    };
  }

  static text(key, text, cls = '', title = '', extra = {}) {
    return { key, kind: 'text', text: String(text), cls, title, ...extra };
  }

  static code(key, text) {
    return { key, kind: 'code', text: String(text) };
  }

  static bar(key, percent, indeterminate = false) {
    return { key, kind: 'bar', text: '', percent: Number(percent) || 0, indeterminate: !!indeterminate };
  }

  static action(key, act, label, { tone = '', title = '', disabled = false, target = null, ...extra } = {}) {
    return { key, kind: 'action', act, label, tone, title, disabled, target, ...extra };
  }

  static line(key, cls, parts, extra = {}) {
    return { key, kind: 'line', cls, parts, ...extra };
  }

  static badge(key, label, tone = '', title = '', extra = {}) {
    return { key, kind: 'badge', label: String(label), tone, title, ...extra };
  }

  static progress(active) {
    const percent = active.total > 0 ? Math.min(100, (active.received / active.total) * 100) : 0;
    return {
      key: 'progress',
      kind: 'progress',
      phase: active.phase || '',
      bytesText: ModelRowParts._bytesText(active),
      percent,
      indeterminate: !!active.indeterminate,
      label: active.label || '',
    };
  }

  static buttons(key, actions) {
    return { key, kind: 'buttons', actions };
  }

  static _bytesText(active) {
    const format = ByteFormatter.bytes;
    if (active.total > 0) return `${format(active.received)} / ${format(active.total)}`;
    return active.received ? format(active.received) : '';
  }
}
