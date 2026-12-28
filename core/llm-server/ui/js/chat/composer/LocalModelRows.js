import ContextOptionText from './ContextOptionText.js';
import ByteFormatter from '../../format/ByteFormatter.js';
import ModelTree from '../../models/ModelTree.js';

export default class LocalModelRows {
  constructor(picker, ctx) {
    this._picker = picker;
    this._ctx = ctx;
  }

  rows(openRef) {
    const { state } = this._ctx;
    if (!state.localModels.length) return [];
    const rows = [{ key: 'group:Local', kind: 'group', label: 'Local', route: '', routeTone: '', routeTip: '' }];
    for (const pos of ModelTree.flatten(ModelTree.build(state.localModels))) {
      if (pos.firstOfLine) rows.push(LocalModelRows.headRow(pos));
      rows.push(this._modelRow(pos.item, pos.item.ref === openRef));
    }
    return rows;
  }

  static headRow(pos) {
    return { key: 'head:' + pos.family + '|' + (pos.line || ''), kind: 'head', family: pos.family, line: pos.line || '', familyStart: !!pos.firstOfFamily };
  }

  static parts(m) {
    const g = ModelTree.groupingOf(m);
    const name = g.variant || (g.quant ? '' : ModelTree.label(m));
    return [
      g.quant ? { key: 'quant', kind: 'quant', text: g.quant } : null,
      name ? { key: 'name', kind: 'name', text: name } : null,
      m.totalBytes ? { key: 'size', kind: 'meta', text: ByteFormatter.gb(m.totalBytes) } : null,
      m.hasFit ? null : { key: 'estimated', kind: 'estimated', text: 'estimated' },
    ].filter(Boolean);
  }

  static tooltip(m, sel) {
    return (sel ? 'In use: ' : 'Use ') + ModelTree.label(m) + (m.summary ? '\n' + m.summary : '');
  }

  _modelRow(m, open) {
    const sel = m.ref === this._ctx.state.modelRef;
    const chosen = this._picker.chosenCtx(m);
    const name = m.displayName || m.name;
    const profiles = this._picker.profileRows(this._picker.profilesOf(m.ref));
    const contexts = m.contextOptions || [];
    return {
      key: 'local:' + m.ref,
      kind: 'local',
      ref: m.ref,
      sel,
      tip: LocalModelRows.tooltip(m, sel),
      parts: LocalModelRows.parts(m),
      hasContexts: contexts.length > 0,
      ctxLabel: chosen ? ContextOptionText.ctxLabel(chosen) : 'Context',
      ctxTitle: 'Context length for ' + name,
      ctxOpen: open && contexts.length > 0,
      contexts: open ? contexts.map((opt) => LocalModelRows._contextChip(m.ref, opt, chosen === opt.tokens)) : [],
      hasProfiles: profiles.length > 0,
      profiles,
      ...this._picker.tuneFields(m.ref, name),
      ...this._picker.detectFields(m),
    };
  }

  static _contextChip(ref, opt, selected) {
    const spec = ContextOptionText.compact(opt, selected);
    return { key: String(opt.tokens), ref, tokens: opt.tokens, cls: spec.cls.join(' '), label: spec.label, note: spec.note, tip: spec.tip };
  }
}
