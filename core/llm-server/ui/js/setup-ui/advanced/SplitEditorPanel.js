import PlacementText from './PlacementText.js';
import LlmSplit from './LlmSplit.js';

export default class SplitEditorPanel {
  static LABEL_MIN_PERCENT = 12;

  constructor(view) {
    this._view = view;
  }

  data() {
    const editor = this._view.model.splitEditor;
    if (!editor) return { splitOpen: false, splitTitle: '', splitHint: '', splitMax: 0, splitValue: 0, splitTargets: [], ...SplitEditorPanel.bar(null) };
    const total = editor.totalBytes || 1;
    return {
      splitOpen: true,
      splitTitle: 'Split LLM: ' + PlacementText.gb(total) + ' total',
      splitHint: 'Drag to set how much stays on GPU ' + editor.primaryCard + '; send the rest to another card (tensor-split) or RAM (offload).',
      splitMax: Math.round(total / 1e6),
      splitValue: Math.round(editor.boundaryBytes / 1e6),
      splitTargets: this._targets(editor),
      ...SplitEditorPanel.bar(editor),
    };
  }

  static move(editor, megabytes) {
    editor.boundaryBytes = LlmSplit.clampBoundary(editor.totalBytes || 1, megabytes);
    return SplitEditorPanel.bar(editor);
  }

  static bar(editor) {
    if (!editor) return { splitPrimaryWidth: '0%', splitPrimaryText: '', splitOverflowWidth: '0%', splitOverflowText: '', splitOverGb: '' };
    const total = editor.totalBytes || 1;
    const primaryPercent = Math.max(0, Math.min(100, (editor.boundaryBytes / total) * 100));
    const overflowPercent = 100 - primaryPercent;
    return {
      splitPrimaryWidth: primaryPercent + '%',
      splitPrimaryText: primaryPercent > SplitEditorPanel.LABEL_MIN_PERCENT ? PlacementText.gb(editor.boundaryBytes) : '',
      splitOverflowWidth: overflowPercent + '%',
      splitOverflowText: overflowPercent > SplitEditorPanel.LABEL_MIN_PERCENT ? PlacementText.gb(total - editor.boundaryBytes) : '',
      splitOverGb: SplitEditorPanel.overflowGb(editor),
    };
  }

  static overflowGb(editor) {
    return (((editor.totalBytes || 1) - editor.boundaryBytes) / LlmSplit.GIB).toFixed(1);
  }

  _targets(editor) {
    const targets = [];
    for (const d of (this._view.model.snapshot.devices || [])) {
      if (d.index === editor.primaryCard) continue;
      const active = !!(editor.target && editor.target.kind === 'gpu' && editor.target.idx === d.index);
      targets.push({ key: 'g' + d.index, label: 'GPU ' + d.index, active, rig: null, target: { kind: 'gpu', idx: d.index } });
    }
    targets.push({ key: 'ram', label: 'System RAM', active: !!(editor.target && editor.target.kind === 'ram'), rig: null, target: { kind: 'ram' } });
    return targets;
  }
}
