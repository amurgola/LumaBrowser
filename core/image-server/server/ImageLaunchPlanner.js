const path = require('path');
const MediaLaunchPlanner = require('../../media-shared/MediaLaunchPlanner');

class ImageLaunchPlanner extends MediaLaunchPlanner {
  static GIB = 1024 * 1024 * 1024;
  static HOST = '127.0.0.1';

  static FILE_ROLE_FLAGS = [
    ['highNoise', '--high-noise-diffusion-model', false],
    ['vae', '--vae', false],
    ['audioVae', '--audio-vae', true],
    ['llm', '--llm', false],
    ['tokenizer', '--tokenizer', false],
    ['clip_l', '--clip_l', false],
    ['t5xxl', '--t5xxl', false],
    ['vision', '--llm_vision', true],
    ['clipVision', '--clip_vision', true],
  ];

  static PERFORMANCE_FLAGS = ['--diffusion-fa', '--diffusion-conv-direct', '--vae-conv-direct'];

  static SAGE_ATTENTION_FLAG = '--sage-attn';

  static EAGER_LOAD_FLAG = '--eager-load';
  static BACKEND_FLAG = '--backend';

  static REF_IMAGE_ARGS_FLAG = '--ref-image-args';

  static VAE_TILE_SIZE_FLAG = '--vae-tile-size';

  static inferLoaderFlag(filePath) {
    const ext = path.extname(filePath || '').toLowerCase();
    return ext === '.gguf' ? '--diffusion-model' : '-m';
  }

  static preferSdServer(binaryPath) {
    const base = path.basename(binaryPath).toLowerCase();
    if (base.startsWith('sd-server')) return binaryPath;
    const ext = process.platform === 'win32' ? '.exe' : '';
    return path.join(path.dirname(binaryPath), `sd-server${ext}`);
  }

  _validate() {
    const { model, runtime, port } = this._options;
    if (!model) throw new Error('ImageLaunchPlanner: model is required');
    if (!runtime) throw new Error('ImageLaunchPlanner: runtime is required');
    if (!runtime.binaryPath) throw new Error('ImageLaunchPlanner: runtime has no binaryPath');
    if (!port || typeof port !== 'number') throw new Error('ImageLaunchPlanner: port is required');
    const diffusion = model.files && model.files.diffusion;
    if (!diffusion || !diffusion.path) throw new Error('ImageLaunchPlanner: model.files.diffusion.path is required');
  }

  _resolveSettings() {
    const { runtime, overrides } = this._options;
    this._overrides = overrides || {};
    this._unsupported = new Set(Array.isArray(runtime.unsupportedFlags) ? runtime.unsupportedFlags : []);
    this._autoFit = !!this._overrides.autoFit && !this._unsupported.has('--auto-fit');
    this._int8Weights = !!this._overrides.int8Weights && !!this._options.model.files.diffusion.int8Path;
  }

  _buildArgs() {
    return [
      ...this._listenArgs(),
      ...this._fileRoleArgs(),
      ...this._performanceArgs(),
      ...this._eagerLoadArgs(),
      ...this._sageAttentionArgs(),
      ...this._vaeTilingArgs(),
      ...this._loraDirArgs(),
      ...this._backendArgs(),
      ...this._autoFitArgs(),
      ...this._offloadArgs(),
      ...this._modelLaunchArgs(),
      ...this._runtimeExtraArgs(),
    ];
  }

  _resolveBinaryPath() {
    return ImageLaunchPlanner.preferSdServer(this._options.runtime.binaryPath);
  }

  _describePlan(args) {
    const { model, runtime, port, publicPort } = this._options;
    return {
      port: typeof publicPort === 'number' && publicPort > 0 ? publicPort : port,
      privatePort: port,
      modelId: model.id,
      runtimeId: runtime.id,
      offloadToCpu: args.includes('--offload-to-cpu'),
      autoFit: args.includes('--auto-fit'),
      maxVram: ImageLaunchPlanner._valueAfter(args, '--max-vram'),
      backendDevice: ImageLaunchPlanner._valueAfter(args, ImageLaunchPlanner.BACKEND_FLAG),
      vaeTiling: args.includes('--vae-tiling'),
      flashAttention: args.includes('--diffusion-fa'),
      sageAttention: args.includes(ImageLaunchPlanner.SAGE_ATTENTION_FLAG),
      int8Weights: this._int8Weights,
      eagerLoad: args.includes(ImageLaunchPlanner.EAGER_LOAD_FLAG),
      refImageArgs: !!this._overrides.refImageArgs,
      vaeTileSize: ImageLaunchPlanner._valueAfter(args, ImageLaunchPlanner.VAE_TILE_SIZE_FLAG),
      files: ImageLaunchPlanner._fileBasenames(model.files),
    };
  }

  _listenArgs() {
    const diffusion = this._options.model.files.diffusion;
    const loaderFlag = diffusion.loaderFlag || ImageLaunchPlanner.inferLoaderFlag(diffusion.path);
    return [
      loaderFlag, this._int8Weights ? diffusion.int8Path : diffusion.path,
      '--listen-ip', ImageLaunchPlanner.HOST,
      '--listen-port', String(this._options.port),
      '-v',
    ];
  }

  _fileRoleArgs() {
    const files = this._options.model.files;
    const args = [];
    for (const [role, defaultFlag, roleMayOverride] of ImageLaunchPlanner.FILE_ROLE_FLAGS) {
      const file = files[role];
      if (!file || !file.path) continue;
      const flag = roleMayOverride ? (file.loaderFlag || defaultFlag) : defaultFlag;
      args.push(flag, file.path);
    }
    return args;
  }

  _performanceArgs() {
    return ImageLaunchPlanner.PERFORMANCE_FLAGS.filter((flag) => !this._unsupported.has(flag));
  }

  _sageAttentionArgs() {
    const flag = ImageLaunchPlanner.SAGE_ATTENTION_FLAG;
    if (!this._overrides.sageAttention || this._unsupported.has(flag)) return [];
    const withSage = this._options.model.sageLaunchArgs;
    return [flag, ...(Array.isArray(withSage) ? withSage : [])];
  }

  _eagerLoadArgs() {
    const flag = ImageLaunchPlanner.EAGER_LOAD_FLAG;
    return this._overrides.eagerLoad && !this._unsupported.has(flag) ? [flag] : [];
  }

  _vaeTilingArgs() {
    if (!this._overrides.vaeTiling || this._unsupported.has('--vae-tiling')) return [];
    const size = this._overrides.vaeTileSize;
    if (!size || this._unsupported.has(ImageLaunchPlanner.VAE_TILE_SIZE_FLAG)) return ['--vae-tiling'];
    return ['--vae-tiling', ImageLaunchPlanner.VAE_TILE_SIZE_FLAG, String(size)];
  }

  _loraDirArgs() {
    const loraDir = this._overrides.loraDir;
    return loraDir && !this._unsupported.has('--lora-model-dir') ? ['--lora-model-dir', loraDir] : [];
  }

  _backendArgs() {
    const device = this._overrides.backendDevice;
    return typeof device === 'string' && device.length ? [ImageLaunchPlanner.BACKEND_FLAG, device] : [];
  }

  _autoFitArgs() {
    if (!this._autoFit) return [];
    const args = this._overrides.autoFitForm === 'bare' ? ['--auto-fit'] : ['--auto-fit', 'on'];
    const budget = this._overrides.autoFit;
    if (typeof budget === 'string' && budget.length) args.push('--max-vram', budget);
    return args;
  }

  _offloadArgs() {
    if (this._autoFit && !this._pooledOnOneCard()) return [];
    const usableVram = ImageLaunchPlanner._usableVramBytes(this._options.diagnostics);
    const minVram = Number(this._options.model.minVramBytes) || 0;
    const tooSmall = minVram > 0 && usableVram > 0 && usableVram < minVram;
    return this._overrides.offloadToCpu || this._overrides.hotswapPooled || tooSmall ? ['--offload-to-cpu'] : [];
  }

  _pooledOnOneCard() {
    const budget = this._overrides.autoFit;
    return !!this._overrides.hotswapPooled && typeof budget === 'string' && budget.length > 0 && !budget.includes(',');
  }

  _modelLaunchArgs() {
    const launchArgs = this._options.model.launchArgs;
    if (!Array.isArray(launchArgs)) return [];
    const dropClipOnCpu = this._overrides.clipOnCpu === false;
    return launchArgs.filter((arg) => !(dropClipOnCpu && arg === '--clip-on-cpu'));
  }

  _runtimeExtraArgs() {
    const extraArgs = this._options.runtime.extraArgs;
    return Array.isArray(extraArgs) ? [...extraArgs] : [];
  }

  static _usableVramBytes(diagnostics) {
    if (!diagnostics) return 0;
    const vram = (diagnostics.budget || {}).vram || {};
    return Number(vram.maxBytes) || Number(vram.totalBytes) || 0;
  }

  static _valueAfter(args, flag) {
    const at = args.indexOf(flag);
    return at >= 0 && at + 1 < args.length ? args[at + 1] : null;
  }

  static _fileBasenames(files) {
    const names = {};
    for (const [role, file] of Object.entries(files)) {
      if (file && file.path) names[role] = path.basename(file.path);
    }
    return names;
  }
}

module.exports = ImageLaunchPlanner;
