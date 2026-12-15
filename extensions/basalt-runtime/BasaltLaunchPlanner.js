const BasaltCard = require('./BasaltCard');
const BasaltCatalog = require('./BasaltCatalog');
const BasaltContextSizer = require('./BasaltContextSizer');
const BasaltKvMode = require('./BasaltKvMode');
const BasaltModelEntries = require('./BasaltModelEntries');
const CoreRequire = require('./CoreRequire');

const LaunchFinalizer = CoreRequire.load('llm-server/server/launcher/LaunchFinalizer');
const ModelFamilies = CoreRequire.load('llm-server/server/ModelFamilies');
const UserArgs = CoreRequire.load('llm-server/server/UserArgs');

class BasaltLaunchPlanner {
  static DEFAULT_NATIVE_CTX = 262144;
  static DEFAULT_CONTEXT = 131072;
  static MAX_PARALLEL = 8;
  static HOST = '127.0.0.1';
  static SLEEP_SIZING_ON_WINDOWS = 'card';
  static SLEEP_PATH = '/v1/sleep';
  static UNLOAD_PATH = '/v1/unload';
  static SPLIT_MODE = 'split';
  static UNTRIED_PACK_ON_ARM = 'This Basalt pack was not run on Linux arm64, where the GPU shares the system\'s memory. There Basalt runs the Qwen3.8 27B and Qwen4 35B A3B packs.';
  static UNIFIED_VRAM_RESERVE_MIB = 8192;
  static VRAM_RESERVE_FLAG = '--vram-reserve-mib';
  static RAM_EXPERTS_FLAG = '--resident-budget-gib';
  static UNIFIED_RAM_EXPERTS_GIB = 3;
  static MAPPED_EXPERTS_FLAG = '--mmap-experts';
  static SPLIT_CARD_COST_BYTES = Math.round(5.5 * BasaltContextSizer.GiB);

  constructor({ model, runtime, port, overrides, apiKey, diagnostics, userArgs, platform = process.platform, arch = process.arch }) {
    this._model = model;
    this._runtime = runtime;
    this._port = port;
    this._overrides = overrides || {};
    this._apiKey = typeof apiKey === 'string' && apiKey.length > 0 ? apiKey : null;
    this._diagnostics = diagnostics;
    this._userArgs = UserArgs.normalize(userArgs);
    this._platform = platform;
    this._unifiedMemory = BasaltCatalog.hostKey(platform, arch) === BasaltCatalog.UNIFIED_MEMORY_HOST;
  }

  static plan(options) {
    return new BasaltLaunchPlanner(options).execute();
  }

  execute() {
    this._validate();
    this._resolvePack();
    this._resolveCard();
    this._resolveSplitCards();
    this._resolveSlots();
    this._resolveKv();
    this._sizeContext();
    this._resolveVision();
    this._resolveSleep();
    this._buildServeArgs();
    return this._wrapLaunch(this._buildPlan());
  }

  _validate() {
    const { _model: model, _runtime: runtime, _port: port } = this;
    if (!model) throw new Error('basalt planLaunch: model is required');
    if (!runtime || !runtime.binaryPath) throw new Error('basalt planLaunch: runtime has no binaryPath');
    if (!Array.isArray(model.weights) || !model.weights[0] || !model.weights[0].path) throw new Error('basalt planLaunch: model has no pack path');
    if (!port || typeof port !== 'number') throw new Error('basalt planLaunch: port is required');
  }

  _resolvePack() {
    this._packPath = this._model.weights[0].path;
    this._entry = BasaltModelEntries.forModel(this._model);
    this._pack = this._entry ? this._entry.basalt : null;
    this._family = this._pack ? this._pack.family : ModelFamilies.detect(this._model);
    if (this._unifiedMemory && this._pack && !BasaltModelEntries.runsOnUnifiedMemory(this._pack)) throw new Error(BasaltLaunchPlanner.UNTRIED_PACK_ON_ARM);
  }

  _resolveCard() {
    const build = BasaltCatalog.buildFor(this._runtime.id);
    if (!build) throw new Error(`basalt planLaunch: ${this._runtime.id} is not a Basalt build`);
    const devices = this._diagnostics && this._diagnostics.cuda && this._diagnostics.cuda.devices;
    const manifestCard = this._runtime.manifest && this._runtime.manifest.gpu;
    this._card = BasaltCard.pick(devices, build) || (manifestCard && manifestCard.index != null ? manifestCard : null);
    if (!this._card) throw new Error(BasaltCard.noCardReason(build));
  }

  _resolveSplitCards() {
    this._splitCards = [];
    if (!this._pack || this._pack.sizing !== 'card' || this._userFlag('--gpu-mode') !== BasaltLaunchPlanner.SPLIT_MODE) return;
    const devices = (this._diagnostics && this._diagnostics.cuda && this._diagnostics.cuda.devices) || [];
    const listed = String(this._userFlag('--gpu') || '').split(',').map((text) => text.trim()).filter(Boolean);
    const indices = listed[0] === 'all' ? devices.map((device, index) => index) : listed.map(Number);
    const cards = indices.map((index) => (devices[index] ? BasaltCard.describe(devices[index], index) : null));
    if (cards.length > 1 && cards.every((card) => card && card.vramBytes)) this._splitCards = cards;
  }

  _userFlag(name) {
    const at = this._userArgs.indexOf(name);
    if (at !== -1) return this._userArgs[at + 1] || null;
    const joined = this._userArgs.find((arg) => arg.startsWith(`${name}=`));
    return joined ? joined.slice(name.length + 1) : null;
  }

  get _isSplit() {
    return this._splitCards.length > 1;
  }

  get _sizingVramBytes() {
    if (!this._isSplit) return this._card.vramBytes;
    const total = this._splitCards.reduce((sum, card) => sum + card.vramBytes, 0);
    return total - (this._splitCards.length - 1) * BasaltLaunchPlanner.SPLIT_CARD_COST_BYTES;
  }

  _resolveSlots() {
    const requested = Math.floor(Number(this._overrides.maxConcurrent));
    this._slots = Number.isFinite(requested) && requested >= 1 ? Math.min(BasaltLaunchPlanner.MAX_PARALLEL, requested) : 1;
  }

  _resolveKv() {
    this._kv = BasaltKvMode.resolve({ pack: this._pack, cacheType: this._overrides.cacheTypeK, slots: this._slots });
  }

  _sizeContext() {
    const addon = this._model.addon || {};
    const requested = Math.floor(Number(this._overrides.contextSize));
    this._requested = requested > 0 ? requested : (addon.defaultContextSize || (this._entry && this._entry.defaultContextSize) || BasaltLaunchPlanner.DEFAULT_CONTEXT);
    this._weights = Number(this._model.weightsTotalBytes) || 0;
    this._fit = BasaltContextSizer.fit({
      requested: this._requested,
      nativeCtx: addon.contextLength || (this._entry && this._entry.contextLength) || BasaltLaunchPlanner.DEFAULT_NATIVE_CTX,
      pack: this._pack,
      kv: this._kv.kv,
      slots: this._slots,
      vramBytes: this._sizingVramBytes,
    });
  }

  _resolveVision() {
    this._visionAvailable = !!(this._pack && this._pack.vision);
    this._visionOn = this._visionAvailable && this._overrides.suppressMmprojLoad === false;
  }

  _resolveSleep() {
    const options = this._overrides.frameworkOptions || {};
    const seconds = Math.floor(Number(options.idleSleep));
    this._sleepSeconds = Number.isFinite(seconds) && seconds > 0 ? seconds : 0;
    this._keepSleepRam = !!options.keepSleepRam;
    this._packCanSleep = !this._unifiedMemory && this._canSleepOnPlatform();
  }

  _canSleepOnPlatform() {
    return this._platform !== 'win32' || !!(this._pack && this._pack.sizing === BasaltLaunchPlanner.SLEEP_SIZING_ON_WINDOWS);
  }

  get _sleepOn() {
    return this._sleepSeconds > 0 && this._packCanSleep;
  }

  get _releasePaths() {
    if (this._unifiedMemory) return [];
    const sleeps = this._sleepOn && BasaltCatalog.hasSleepEndpoint(this._runtime.id);
    return sleeps ? [BasaltLaunchPlanner.SLEEP_PATH, BasaltLaunchPlanner.UNLOAD_PATH] : [BasaltLaunchPlanner.UNLOAD_PATH];
  }

  get _apiModelName() {
    const id = (this._model.addon && this._model.addon.modelId) || (this._entry && this._entry.sidecar.modelId) || 'basalt';
    return String(id).replace(/[^A-Za-z0-9._-]/g, '-');
  }

  get _specOff() {
    return !!this._overrides.noSpecDrafter;
  }

  get _userPicksCards() {
    return this._userArgs.some((arg) => arg === '--gpu' || arg.startsWith('--gpu='));
  }

  _buildServeArgs() {
    this._serveArgs = [
      'serve', this._packPath,
      '--alias', this._apiModelName,
      '--host', BasaltLaunchPlanner.HOST,
      '--port', String(this._port),
      ...(this._userPicksCards ? [] : ['--gpu', String(this._card.index)]),
      '--max-context', String(this._fit.contextSize),
      ...this._slotArgs(),
    ];
    if (this._kv.kv) this._serveArgs.push('--kv', this._kv.kv);
    if (this._reservesUnifiedMemory) this._serveArgs.push(BasaltLaunchPlanner.VRAM_RESERVE_FLAG, String(BasaltLaunchPlanner.UNIFIED_VRAM_RESERVE_MIB));
    if (this._capsRamExperts) this._serveArgs.push(BasaltLaunchPlanner.RAM_EXPERTS_FLAG, String(BasaltLaunchPlanner.UNIFIED_RAM_EXPERTS_GIB));
    if (this._specOff) this._serveArgs.push('--spec', '0');
    if (this._visionOn) this._serveArgs.push('--vision', 'dynamic');
    if (this._sleepOn) this._serveArgs.push('--idle-sleep', String(this._sleepSeconds));
    if (this._sleepOn && this._keepSleepRam) this._serveArgs.push('--keep-sleep-ram');
    if (this._apiKey) this._serveArgs.push('--api-key', this._apiKey);
    this._serveArgs.push(...(Array.isArray(this._runtime.extraArgs) ? this._runtime.extraArgs : []), ...this._userArgs);
  }

  get _reservesUnifiedMemory() {
    const flag = BasaltLaunchPlanner.VRAM_RESERVE_FLAG;
    return this._unifiedMemory && !this._userArgs.some((arg) => arg === flag || arg.startsWith(`${flag}=`));
  }

  get _capsRamExperts() {
    const expertPack = !!this._pack && this._pack.sizing !== 'card';
    const own = this._userFlag(BasaltLaunchPlanner.RAM_EXPERTS_FLAG) || this._userArgs.includes(BasaltLaunchPlanner.MAPPED_EXPERTS_FLAG);
    return this._unifiedMemory && expertPack && !own;
  }

  _slotArgs() {
    if (!BasaltCatalog.slotsFromPool(this._runtime.version)) return ['--parallel', String(this._slots)];
    if (this._unifiedMemory) return this._userFlag('--max-running') ? [] : ['--max-running', String(this._slots)];
    return this._slots > 1 ? ['--max-running', String(this._slots)] : [];
  }

  _familySampler() {
    const profile = ModelFamilies.launchArgs(this._family).profile;
    return profile && profile.samplerDefaults ? { ...profile.samplerDefaults } : null;
  }

  _notes() {
    const fmt = BasaltContextSizer.formatBytes;
    const { _runtime: runtime, _model: model, _card: card, _fit: fit, _kv: kv } = this;
    const notes = [...fit.notes];
    if (kv.note) notes.push(kv.note);
    notes.push(`Runtime: ${runtime.name || 'Basalt'} (native)${runtime.version ? ' @ ' + runtime.version : ''}.`);
    notes.push(`Model: ${model.name} · ${fmt(this._weights)} (${(model.addon && model.addon.quant) || 'Basalt pack'}).`);
    notes.push(`Context: ${fit.contextSize.toLocaleString()} tokens shared by ${this._slots} slot${this._slots === 1 ? '' : 's'}, KV ${kv.kv || 'engine default'}${this._kvSizeText()}; drafting ${this._specOff ? 'off' : 'on (the pack\'s drafter)'}.`);
    notes.push(this._gpuNote());
    if (this._reservesUnifiedMemory) notes.push(`Memory: the GPU shares the system's RAM; ${BasaltContextSizer.formatBytes(BasaltLaunchPlanner.UNIFIED_VRAM_RESERVE_MIB * BasaltContextSizer.MiB)} of it is kept free of the engine (${BasaltLaunchPlanner.VRAM_RESERVE_FLAG}).`);
    notes.push(this._visionOn ? 'Vision: on (--vision dynamic, the projector inside the pack).' : 'Vision: off for this launch.');
    const sleep = this._sleepNote();
    if (sleep) notes.push(sleep);
    if (this._userArgs.length > 0) notes.push(`User flags appended: ${this._userArgs.join(' ')}.`);
    notes.push(this._apiKey ? 'Auth: --api-key set from API security.' : 'Auth: loopback server without an API key.');
    return notes;
  }

  _sleepNote() {
    if (this._sleepSeconds === 0) return null;
    if (this._unifiedMemory) return 'Sleep: off for this launch; this GPU shares the system\'s memory, so a sleep would free none.';
    if (!this._packCanSleep) return 'Sleep: off for this launch; on Windows only the dense pack can sleep.';
    const keep = this._keepSleepRam ? ', and the sleep memory stays held while awake (--keep-sleep-ram)' : '';
    return `Sleep: on after ${this._sleepSeconds} s idle (--idle-sleep ${this._sleepSeconds}): the VRAM moves to RAM until the next request${keep}.`;
  }

  _gpuNote() {
    const card = this._card;
    const described = `${card.index}${card.name ? ' (' + card.name + ')' : ''}${card.vramBytes ? ', ' + BasaltContextSizer.formatBytes(card.vramBytes) : ''}`;
    if (this._isSplit) {
      const cards = this._splitCards.map((each) => `${each.index}${each.name ? ' (' + each.name + ')' : ''}`).join(' and ');
      return `GPU: the extra flags split the model over cards ${cards}; the context is sized for them together, ${BasaltContextSizer.formatBytes(this._sizingVramBytes)}.`;
    }
    if (this._userPicksCards) return `GPU: the extra flags pick the cards; the context is sized for the main card, ${described}.`;
    return `GPU: --gpu ${described}; no other card is used.`;
  }

  _kvSizeText() {
    const perPosition = BasaltKvMode.bytesPerPosition(this._pack, this._kv.kv);
    return perPosition ? ` (~${BasaltContextSizer.formatBytes(perPosition * this._fit.contextSize)})` : '';
  }

  _buildPlan() {
    const { _fit: fit, _card: card } = this;
    return {
      contextSize: fit.contextSize,
      requestedContextSize: this._requested,
      mmprojPath: this._visionOn ? this._packPath : null,
      mmprojAvailable: this._visionAvailable,
      cacheTypeK: this._kv.kv, cacheTypeV: this._kv.kv,
      ngl: null,
      fullOffload: fit.fits,
      partial: null,
      gguf: null,
      singleGpu: String(card.index),
      flashAttn: true,
      swaFull: false,
      mtp: { enabled: !this._specOff, draftTokens: null },
      maxConcurrent: this._slots,
      maxConcurrentRequested: this._slots,
      ctxPerSlot: Math.floor(fit.contextSize / this._slots),
      apiKeyRequired: !!this._apiKey,
      skippedFlags: [],
      userArgs: this._userArgs.slice(),
      vramAvailableBytes: this._sizingVramBytes || 0,
      modelEstimatedBytes: fit.estimatedBytes,
      perGpu: this._planCards().map((each) => ({ index: each.index, name: each.name, totalBytes: each.vramBytes })),
      runtimeId: this._runtime.id,
      runtimeName: this._runtime.name,
      modelName: this._model.name,
      apiModelName: this._apiModelName,
      modelFamily: this._family || null,
      familySamplerDefaults: this._familySampler(),
      port: this._port,
      basalt: true,
      mode: 'native',
      distro: null,
      host: BasaltLaunchPlanner.HOST,
      processPattern: 'basalt',
      cudaDevice: card.index,
      notes: this._notes(),
    };
  }

  _planCards() {
    if (this._isSplit) return this._splitCards;
    return this._card.vramBytes ? [this._card] : [];
  }

  _wrapLaunch(plan) {
    const releasePaths = this._releasePaths;
    return {
      binaryPath: this._runtime.binaryPath,
      args: this._serveArgs,
      plan,
      killTree: true,
      ...(releasePaths.length ? { suspend: { paths: releasePaths } } : {}),
      modelPath: this._packPath,
      authKey: this._apiKey,
      cudaDevice: null,
      healthTimeoutMs: LaunchFinalizer.healthTimeoutMs(this._weights),
    };
  }
}

module.exports = BasaltLaunchPlanner;
