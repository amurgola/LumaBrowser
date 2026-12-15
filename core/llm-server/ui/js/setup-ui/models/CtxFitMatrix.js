import ModelRowParts from '../../models/ModelRowParts.js';

export default class CtxFitMatrix {
  static DEFAULT_KV_MODES = [
    { id: 'f16', short: 'f16 KV', help: 'Full-precision KV cache: 2 bytes per element' },
    { id: 'q8_0', short: 'q8 KV', help: 'Quantised KV cache (q8_0): roughly half the VRAM of f16' },
  ];

  static SUB_TIP = 'From the launch planner: the decision Start would make with the VRAM free right now and your GPU headroom. Rungs the fit test has measured show their recorded numbers while they still fit that way; the rest are planner estimates with a predicted speed. Hover a pill for detail. Green = full GPU offload · Yellow = partial GPU/CPU split · Red = CPU-bound · Grey = can\'t estimate';

  static MTP_TIP = 'MTP draft branch: extra weights, a draft KV cache, and ~256 MB scratch. The matrix includes this cost because the launcher engages MTP automatically for MTP-grafted GGUFs.';

  static DRAFTER_TIP = 'Speculative drafter: its weights and draft KV cache. The matrix includes this cost because the launcher loads the drafter chosen under Drafter.';

  static specNotes(model) {
    const hasDrafter = Array.isArray(model.drafter) && model.drafter.length > 0;
    const spec = model.speculation || (hasDrafter ? 'drafter' : (model.mtpCapable ? 'mtp' : 'none'));
    if (spec === 'drafter') return [ModelRowParts.text('spec', '+ drafter overhead', 'model-ctxfit-mtp', CtxFitMatrix.DRAFTER_TIP, { specNote: 'drafter' })];
    return spec === 'mtp' ? [ModelRowParts.text('spec', '+ MTP overhead', 'model-ctxfit-mtp', CtxFitMatrix.MTP_TIP)] : [];
  }

  static entries(model, opts) {
    if (model.kind !== 'weights') return [];
    const g = model.gguf;
    if (!g || !g.parsed || !g.blockCount) return [];
    const kvOptions = opts && opts.kvOptions;
    if (!kvOptions) return [];
    const modes = (Array.isArray(opts.kvModes) && opts.kvModes.length) ? opts.kvModes : CtxFitMatrix.DEFAULT_KV_MODES;
    return [{
      key: 'ctxfit',
      subTip: CtxFitMatrix.SUB_TIP,
      notes: CtxFitMatrix.speedChips(opts.speed).concat(CtxFitMatrix.specNotes(model)),
      modes: modes.map((mode) => CtxFitMatrix._mode(kvOptions[mode.id] || [], mode)),
    }];
  }

  static speedChips(sp) {
    if (sp && sp.measured != null) return [CtxFitMatrix._measuredChip(sp)];
    if (sp && sp.predicted != null) {
      const n = Number(sp.predicted);
      const title = `Predicted from bytes per token over memory bandwidth at ${Number(sp.depth).toLocaleString()} ctx, without speculative decoding. Run the fit test to measure it.`;
      return [ModelRowParts.text('speed', `~${n >= 10 ? Math.round(n) : n.toFixed(1)} tok/s predicted`, 'model-ctxfit-speed', title, { speed: 'predicted' })];
    }
    return [];
  }

  static _measuredChip(sp) {
    const d = sp.measuredAtDepth;
    const hasDepth = !!(d && d.tokensPerSec != null && d.tokens);
    const atDepth = hasDepth ? `, ${Number(d.tokensPerSec).toFixed(1)} at ${Math.round(Number(d.tokens) / 1024)}K` : '';
    const depthTip = hasDepth
      ? ` Behind ${Number(d.tokens).toLocaleString()} tokens of history: ${Number(d.tokensPerSec).toFixed(1)} tok/s${d.predicted != null ? ` (planner predicted ~${Math.round(Number(d.predicted))})` : ''}.`
      : '';
    const title = `Measured by the fit test at ${Number(sp.depth).toLocaleString()} ctx (${sp.kv || 'f16'} KV).${depthTip}`;
    return ModelRowParts.text('speed', `${Number(sp.measured).toFixed(1)} tok/s measured${atDepth}`, 'model-ctxfit-speed', title, { speed: 'measured' });
  }

  static _mode(rungs, mode) {
    return {
      key: mode.id,
      id: mode.id,
      short: mode.short,
      help: mode.help,
      pills: rungs.map((rung, index) => ({
        key: `${index}:${rung.label}`,
        label: rung.label,
        state: rung.state === 'unknown' ? 'na' : rung.state,
        source: rung.source,
        tip: rung.tip || '',
      })),
    };
  }
}
