const SlotPlan = require('./SlotPlan');
const SpeculationPlan = require('./SpeculationPlan');
const PromptCacheRam = require('./PromptCacheRam');

class PlanSummary {
  static build(state) {
    return {
      ...PlanSummary._context(state),
      ...PlanSummary._speculation(state),
      ...PlanSummary._placement(state),
      ...PlanSummary._serving(state),
      ...PlanSummary._experts(state),
      ...PlanSummary._accounting(state),
    };
  }

  static _context({ kv, userArgs, loading, vision, files, family, batch }) {
    return {
      contextSize: kv.contextSize,
      microBatch: batch.reduced ? batch.microBatch : null,
      userArgs: userArgs.slice(),
      loadMode: loading.useMmap ? 'mmap' : 'none',
      loadModeFlag: loading.loadModeFlag,
      ramPinSlowsDecode: !!loading.ramPinSlowsDecode,
      mmprojPath: vision.effectiveMmprojPath,
      mmprojAvailable: vision.mmprojAvailable,
      requestedContextSize: kv.requestedContextSize,
      modelFamily: files.family,
      familySamplerDefaults: family.tuning.profile ? { ...family.tuning.profile.samplerDefaults } : null,
    };
  }

  static _speculation({ family, files, spec, kv, flags }) {
    const drafter = family.drafterSpec;
    return {
      drafterPath: drafter ? files.drafterPath : null,
      drafterChoiceKey: files.drafterChoiceKey,
      specDraftNMax: drafter ? (spec.specDraftN || null) : null,
      specType: drafter ? drafter.specType : (spec.mtpEnabled ? 'draft-mtp' : null),
      mtpDraftNMax: spec.mtpEnabled ? spec.mtpDraftNMax : null,
      draftCacheType: spec.draftCacheType,
      cacheTypeK: kv.cacheTypeK,
      cacheTypeV: kv.cacheTypeV,
      kvQuantForcedF16: kv.kvQuantForcedF16,
      mtp: spec.mtpEnabled ? PlanSummary._mtp(spec, files, flags) : null,
      ngramSpec: spec.ngramSpecEnabled,
    };
  }

  static _mtp(spec, files, flags) {
    const ik = flags.specDialect === 'ik';
    return {
      type: ik ? 'mtp' : 'draft-mtp,ngram-mod',
      dialect: flags.specDialect,
      draftNMax: spec.mtpDraftNMax,
      headPath: spec.mtpDetached ? files.mtpHeadPath : null,
      headBytes: spec.mtpDetached ? files.mtpHeadBytes : 0,
      ngramModNMatch: ik ? null : SpeculationPlan.NGRAM_MOD_N_MATCH,
      ngramModNMin: ik ? null : SpeculationPlan.NGRAM_MOD_N_MIN,
      ngramModNMax: ik ? null : SpeculationPlan.NGRAM_MOD_N_MAX,
    };
  }

  static _placement({ offload, files, budget, splits, tensorGate, flags }) {
    const gguf = files.gguf;
    return {
      ngl: offload.ngl,
      fullOffload: offload.fullOffload,
      softHeadroom: !!offload.softHeadroom,
      partial: offload.partial,
      gguf: gguf ? {
        architecture: gguf.architecture, blockCount: gguf.blockCount,
        contextLength: gguf.contextLength, fileTypeName: gguf.fileTypeName,
      } : null,
      singleGpu: offload.singleGpuFits ? budget.perGpu[budget.largestGpuIndex] : null,
      splitMode: splits.emitTensorSplit ? 'tensor' : null,
      tensorSplit: splits.emitTensorSplit ? splits.tensorSplitRatio : null,
      tensorSplitRequested: tensorGate.requested,
      layerSplit: splits.layerFill
        ? { ratio: splits.layerFill.ratio, perDevice: splits.layerFill.perDevice, order: splits.layerFill.order || null }
        : null,
      flashAttn: flags.flashAttn,
      swaFull: offload.swaFull,
    };
  }

  static _serving({ slots, loading, kv }) {
    return {
      cacheReuse: slots.cacheReuseEnabled,
      cacheReuseRequested: slots.cacheReuseRequested,
      cacheReuseOffReason: slots.cacheReuseOffReason,
      cacheReuseMinChunk: slots.cacheReuseEnabled ? SlotPlan.CACHE_REUSE_MIN_CHUNK : null,
      sidePromptsKept: loading.promptCacheRam.source !== 'unsupported' && loading.promptCacheRam.mib !== 0,
      promptCache: {
        cacheRamMiB: loading.promptCacheRam.mib,
        source: loading.promptCacheRam.source,
        reason: loading.promptCacheRam.reason,
        slotPromptSimilarity: loading.slotSimilarityEnabled ? PromptCacheRam.SLOT_PROMPT_SIMILARITY : null,
      },
      maxConcurrent: slots.maxConcurrent,
      maxConcurrentRequested: slots.requestedConcurrent,
      ctxPerSlot: slots.maxConcurrent > 1 ? Math.floor(kv.contextSize / slots.maxConcurrent) : kv.contextSize,
    };
  }

  static _experts({ moe, ramTier }) {
    return {
      cpuMoe: moe.cpuMoeEnabled,
      cpuMoeRequested: moe.cpuMoeRequested,
      cpuMoeAuto: moe.cpuMoeEnabled && moe.cpuMoeAuto,
      moeSplit: moe.cpuMoeEnabled ? {
        expertBytes: moe.moeSplit.expertBytes,
        residentBytes: moe.moeSplit.residentBytes,
        expertFraction: moe.moeSplit.expertFraction,
        hostBytes: moe.moeHostBytes,
        exact: moe.moeExact,
        nCpuMoe: moe.gpuExpertLayers > 0 ? moe.nCpuMoe : null,
        gpuExpertLayers: moe.gpuExpertLayers,
        tensorSplit: moe.tensorSplitRatio,
      } : null,
      moeGpuCacheMib: moe.gpuCache && moe.gpuCache.enabled ? moe.gpuCache.mib : null,
      moeGpuCacheOffReason: moe.cpuMoeEnabled && moe.gpuCache && !moe.gpuCache.enabled ? moe.gpuCache.reason : null,
      moeCacheSingleCardBytes: moe.gpuCache && moe.gpuCache.enabled ? moe.gpuCache.singleCardBytes || null : null,
      moeRamMib: ramTier && ramTier.enabled ? ramTier.mib : null,
      moeRamOffReason: ramTier && !ramTier.enabled && moe.cpuMoeEnabled ? ramTier.reason : null,
      moeRamRegisterMib: ramTier && ramTier.enabled && ramTier.registerMib != null ? ramTier.registerMib : null,
      moeProfilePath: ramTier ? ramTier.profilePath : null,
    };
  }

  static _accounting(state) {
    const { budget, splits, apiKey, skippedFlags, offload, decodeEstimate, flags, files, port, notes, loading } = state;
    return {
      rpc: budget.rpcEnabled ? PlanSummary._rpc(budget, splits) : null,
      spawnEnv: PlanSummary._spawnEnv(loading, splits),
      unifiedMemory: budget.unifiedMemory
        ? { sharedRoomBytes: budget.sharedRoomBytes, hostOffPoolBytes: offload.hostOffPoolBytes || 0, pinnedHostOff: !!loading.pinnedHostOff }
        : null,
      apiKeyRequired: !!apiKey,
      skippedFlags,
      vramAvailableBytes: budget.vramAvailableBytes,
      fullOffloadRoomBytes: budget.fullOffloadRoomBytes,
      modelEstimatedBytes: offload.modelEstimatedBytes,
      headerEstimatedBytes: offload.headerEstimatedBytes,
      measuredVramBytes: offload.measuredVramBytes,
      fitShape: offload.fitShape,
      measuredStale: !!offload.measuredStale,
      perGpu: budget.perGpu,
      decodeEstimate,
      runtimeId: flags.id,
      runtimeName: flags.name,
      modelName: files.name,
      port,
      notes,
    };
  }

  static _spawnEnv(loading, splits) {
    const named = splits.layerFill && splits.layerFill.order ? { CUDA_DEVICE_ORDER: 'PCI_BUS_ID' } : null;
    if (!named) return loading.spawnEnv || null;
    return { ...named, ...(loading.spawnEnv || {}) };
  }

  static _rpc(budget, splits) {
    return {
      servers: budget.rpcServers.map((s) => ({
        addr: s.addr, label: s.label || null,
        totalBytes: Number(s.totalBytes) || 0, freeBytes: Number(s.freeBytes) || 0,
        peerId: s.peerId || null,
      })),
      tensorSplit: splits.rpcSplitRatio,
    };
  }
}

module.exports = PlanSummary;
