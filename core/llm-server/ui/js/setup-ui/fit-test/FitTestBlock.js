import ByteFormatter from '../../format/ByteFormatter.js';
import CtxLadder from '../models/CtxLadder.js';

export default class FitTestBlock {
  static KV_COLUMN_LABELS = { f16: 'KV f16 · full precision', q8_0: 'KV q8_0 · fp8', q8q4: 'KV q8/q4 · asymmetric' };

  static CHAT_SERVER_NOTES = {
    stopping: 'Your chat server was stopped for the test.',
    restarting: 'Restarting your chat server…',
    restarted: 'Chat server restarted.',
  };

  static VRAM_TIPS = {
    missing: 'VRAM not measured: nvidia-smi unavailable on this host.',
    approx: 'Whole-card free-VRAM drop while loaded (per-process VRAM reads as N/A on GeForce/WDDM, so this is the reliable signal: the test runs one model at a time on an otherwise-idle card).',
    exact: 'Exact per-process GPU memory.',
  };

  static RAM_TIP = 'Process working set. Includes the memory-mapped GGUF, which the OS counts even when the weights are fully offloaded to VRAM: so RAM ≈ model size is normal on a full GPU offload.';

  constructor(state, defaults) {
    this._state = state;
    this._defaults = defaults;
  }

  data(path) {
    const st = this._state.get(path);
    const running = this._state.isRunning(path);
    const hasResults = !!(st && st.results && st.results.length);
    const blocked = this._state.busy && this._state.routePath !== path;
    return {
      path,
      running,
      runShown: !running,
      runClass: hasResults ? 'luma-btn luma-btn--sm' : 'luma-btn primary luma-btn--sm',
      runLabel: hasResults ? 'Re-run fit test' : 'Run fit test',
      runBlocked: blocked,
      runTitle: blocked ? 'Another fit test is running' : null,
      ...FitTestBlock._progress(st),
      notes: FitTestBlock._notes(st, running),
      hasResults,
      headRows: hasResults ? FitTestBlock._headRows(st.results) : [],
      bodyRows: hasResults ? this._bodyRows(path, st.results) : [],
      hardware: hasResults ? FitTestBlock._hardware(st) : '',
    };
  }

  static _progress(st) {
    const total = st && st.total ? st.total : 0;
    const index = st && st.index ? st.index : 0;
    const combo = st && st.combo ? `${CtxLadder.label(st.combo.contextTokens)} · KV ${st.combo.kv}` : 'warming up…';
    return { percent: total ? Math.round((index / total) * 100) : 0, progressText: `${index}/${total || '?'} · ${combo}` };
  }

  static _notes(st, running) {
    if (!st) return [];
    const notes = [];
    const chatNote = FitTestBlock._chatServerNote(st.chatServer);
    if (chatNote) notes.push({ key: 'chat', cls: st.chatServer.state === 'restore-failed' ? 'fit-note bad' : 'fit-note', text: chatNote });
    if (st.error) notes.push({ key: 'error', cls: 'fit-note bad', text: st.error });
    if (st.runtime && (running || (st.results && st.results.length))) {
      notes.push({ key: 'runtime', cls: 'fit-note', text: `Measured with ${st.runtime.name} · flash attention forced on.` });
    }
    return notes;
  }

  static _chatServerNote(chatServer) {
    if (!chatServer || !chatServer.state) return null;
    if (chatServer.state === 'restore-failed') return 'Chat server restore failed' + (chatServer.error ? ': ' + chatServer.error : '') + '.';
    return FitTestBlock.CHAT_SERVER_NOTES[chatServer.state] || null;
  }

  static _hardware(st) {
    if (!st.hardware) return '';
    let when = '';
    if (st.ranAt) {
      const date = new Date(st.ranAt);
      if (!isNaN(date)) when = ' · ' + date.toLocaleString();
    }
    return `Measured on ${st.hardware}${when}`;
  }

  static _headRows(results) {
    const kvIds = FitTestBlock._kvIds(results);
    const groups = kvIds.map((id) => ({ key: 'g-' + id, cls: 'grp', colspan: 4, rowspan: null, text: FitTestBlock.KV_COLUMN_LABELS[id] || ('KV ' + id) }));
    const columns = kvIds.flatMap((id) => [
      { key: id + '-vram', cls: 'grp', text: 'VRAM' }, { key: id + '-ram', text: 'RAM' }, { key: id + '-tok', text: 'tok/s' }, { key: id + '-use', text: '' },
    ]).map(FitTestBlock._headCell);
    return [
      { key: 'groups', cells: [FitTestBlock._headCell({ key: 'context', text: 'Context', rowspan: 2 }), ...groups.map(FitTestBlock._headCell)] },
      { key: 'columns', cells: columns },
    ];
  }

  static _headCell(cell) {
    return { key: cell.key, cls: cell.cls || null, colspan: cell.colspan || null, rowspan: cell.rowspan || null, text: cell.text };
  }

  _bodyRows(path, results) {
    const byContext = FitTestBlock._byContext(results);
    const kvIds = FitTestBlock._kvIds(results);
    return [...byContext.keys()].sort((a, b) => a - b).map((context) => ({
      key: 'c' + context,
      cells: [
        FitTestBlock._textCell('ctx', 'ctxcell', CtxLadder.label(context)),
        ...kvIds.flatMap((id) => this._cells(byContext.get(context)[id], path, id)),
      ],
    }));
  }

  static _byContext(results) {
    const byContext = new Map();
    for (const result of results) {
      if (!byContext.has(result.contextTokens)) byContext.set(result.contextTokens, {});
      byContext.get(result.contextTokens)[result.kv] = result;
    }
    return byContext;
  }

  static _kvIds(results) {
    const ids = [];
    for (const result of results) if (!ids.includes(result.kv)) ids.push(result.kv);
    return ids;
  }

  _cells(result, path, kvId) {
    const cell = (suffix, cls, text, extra) => FitTestBlock._textCell(kvId + suffix, cls, text, extra);
    if (!result) return [cell('-vram', 'grp', '…'), cell('-ram', null, '…'), cell('-tok', null, '…'), cell('-use', null, '')];
    if (result.status !== 'ok') return [FitTestBlock._failedCell(result, kvId), cell('-use', null, '')];
    const format = ByteFormatter.bytes;
    const vram = result.vramBytes != null ? (result.vramApprox ? '≈' : '') + format(result.vramBytes) : 'n/a';
    const sub = result.fullOffload === false && result.ngl != null ? ` ·${result.ngl}L` : '';
    return [
      { key: kvId + '-vram', kind: 'metric', cls: 'grp fit-metric', text: vram, tip: FitTestBlock._vramTip(result), sub },
      { key: kvId + '-ram', kind: 'metric', cls: 'fit-metric', text: result.ramBytes != null ? format(result.ramBytes) : 'n/a', tip: result.ramBytes != null ? FitTestBlock.RAM_TIP : null, sub: '' },
      cell('-tok', 'fit-metric', result.tokensPerSec != null ? result.tokensPerSec.toFixed(1) + ' t/s' : 'n/a'),
      this._useCell(result, path, kvId),
    ];
  }

  static _textCell(key, cls, text, extra = {}) {
    return { key, kind: 'text', cls, text, title: null, colspan: null, ...extra };
  }

  static _failedCell(result, kvId) {
    const word = result.status === 'skipped' ? 'skipped' : 'failed';
    return FitTestBlock._textCell(kvId + '-fail', 'grp fit-fail', word + (result.ngl != null ? ` (ngl ${result.ngl})` : ''), {
      colspan: 3, title: (result.error || 'failed') + (result.logsTail ? '\n\n' + result.logsTail : ''),
    });
  }

  static _vramTip(result) {
    if (result.vramBytes == null) return FitTestBlock.VRAM_TIPS.missing;
    return result.vramApprox ? FitTestBlock.VRAM_TIPS.approx : FitTestBlock.VRAM_TIPS.exact;
  }

  _useCell(result, path, kvId) {
    const defaults = this._defaults();
    const active = !!(defaults && defaults.modelPath === path && Number(defaults.contextSize) === result.contextTokens
      && (defaults.kvCacheType || 'f16') === result.kv);
    return {
      key: kvId + '-use',
      kind: 'use',
      cls: active ? 'fit-use active' : 'fit-use',
      label: active ? 'in use' : 'Use',
      path,
      context: result.contextTokens,
      kv: result.kv,
      title: `Pin this model + ${CtxLadder.label(result.contextTokens)} ctx + KV ${result.kv} as the Start defaults`,
    };
  }
}
