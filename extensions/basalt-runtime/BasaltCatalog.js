class BasaltCatalog {
  static FRAMEWORK_ID = 'basalt';
  static HUB = Object.freeze({ tag: 'basalt', extension: '.basalt' });
  static FRAMEWORK_NAME = 'Basalt';
  static UPSTREAM_RUNTIME_ID = 'basalt';
  static LUMA_RUNTIME_ID = 'basalt-luma';

  static CUDA_RUNTIME_ID = 'llama-cpp-cuda13';

  static BLACKWELL = Object.freeze({ series: 'RTX 50', capability: '^12\\.', names: 'RTX 50\\d0|RTX PRO \\d{4}.*Blackwell|RTX Spark' });
  static ADA = Object.freeze({ series: 'RTX 40', capability: '^8\\.9$', names: 'RTX 40\\d0|RTX \\d{4} Ada' });
  static AMPERE = Object.freeze({ series: 'RTX 30', capability: '^8\\.6$', names: 'RTX 30\\d0|RTX A\\d{4}' });

  static BINARY_NAMES = { win32: ['basalt.exe'], linux: ['basalt'] };

  static UNIFIED_MEMORY_HOST = 'linux-arm64';

  static hostKey(platform = process.platform, arch = process.arch) {
    return `${platform}-${arch}`;
  }

  static BASE_OPTIONS = ['maxConcurrent', 'kvCacheType'];

  static IDLE_SLEEP_OFF = 'off';

  static SLEEP_OPTIONS = [
    {
      id: 'idleSleep',
      label: 'Sleep when idle',
      caption: 'Gives the VRAM back while no requests come in',
      help: 'After this long without a request the model goes to sleep: its GPU memory moves to system RAM and the '
        + 'VRAM is given back to other apps. The next request wakes it in about a second. The RAM it holds while '
        + 'asleep cannot be paged out. On Windows only the Qwen3.8 27B pack can sleep.',
      kind: 'choice',
      choices: [
        { id: BasaltCatalog.IDLE_SLEEP_OFF, label: 'Off' },
        { id: '60', label: '1 minute' },
        { id: '300', label: '5 minutes' },
        { id: '900', label: '15 minutes' },
      ],
      default: BasaltCatalog.IDLE_SLEEP_OFF,
      ramNote: 'sleep',
    },
    {
      id: 'keepSleepRam',
      label: 'Keep sleep memory',
      caption: 'Later sleeps are faster; the RAM stays taken while awake',
      help: 'Holds the RAM a sleep uses even while the model is awake, so later sleeps are faster. That RAM cannot be '
        + 'paged out and stays taken for as long as the model is loaded. Matters only while Sleep when idle is on.',
      kind: 'toggle',
      default: false,
      ramNote: 'sleep',
    },
  ];

  static BUILDS = [
    {
      runtimeId: BasaltCatalog.LUMA_RUNTIME_ID,
      name: 'Basalt LumaByte (RTX 50, RTX 40, RTX 30)',
      repo: { owner: 'amurgola', repo: 'basalt' },
      mainCards: [BasaltCatalog.BLACKWELL, BasaltCatalog.ADA, BasaltCatalog.AMPERE],
      description:
        'Cards: an NVIDIA RTX 50, RTX 40 or RTX 30 series card, as the only card, the main card or a second '
        + 'card (0.11.0 was run on an RTX 5090, and with Qwen4 35B A3B, Qwen3.8 27B and Muse Glimmer 1.5 on an RTX 3090; '
        + 'the RTX 40 path was not run here, and Mistral 5 Nano does not run on an RTX 30 card). An older card reads '
        + 'prompts much slower than an RTX 50: about 1,050 tokens a second on an RTX 3090 against 14,000 on an '
        + 'RTX 5090 with Qwen3.8 27B. LumaByte\'s build of its Basalt fork: upstream 0.11.0 with code '
        + 'for all three card generations and a sleep that gives the VRAM back on Windows. A second card is used only '
        + 'when the model\'s extra flags name it, such as --gpu 0,1 --gpu-mode peer; --gpu-mode tensor needs two '
        + 'RTX 50 cards. Loads the same .basalt '
        + 'model packs. On Linux arm64 it runs on the integrated Blackwell GPU of an RTX Spark N1X (compute '
        + 'capability 12.1), the Qwen3.8 27B and Qwen4 35B A3B packs and without the sleep. Measured on one N1X '
        + 'laptop: Qwen3.8 27B reads prompts at about 3,000 tokens a second and decodes at 46 to 72; Qwen4 35B '
        + 'A3B reads prompts at about 3,800 and decodes at 93 to 136.',
      requirementNote:
        'An NVIDIA RTX 50, RTX 40 or RTX 30 series card, a driver of the R580 branch or newer, and Python 3.12 '
        + 'to 3.14 for the install. Linux arm64: an RTX Spark N1X and a CUDA 13 toolkit.',
      options: [...BasaltCatalog.BASE_OPTIONS, ...BasaltCatalog.SLEEP_OPTIONS],
      python: { minMinor: 12, maxMinor: 14 },
      release: {
        tag: 'v0.11.0-luma.1',
        assets: {
          'win32-x64': {
            name: 'basalt-v0.11.0-luma.1-windows-x64.zip',
            bytes: 293074027,
            sha256: '6cca702d59720c7c53255d88c13da50d90dc6fbd17fd798a85b4dabfe91340e1',
          },
          'linux-x64': {
            name: 'basalt-v0.11.0-luma.1-linux-x64.tar.gz',
            bytes: 294588029,
            sha256: '5bec15eb5c61c0a43d914beb967f89a8a6915de08790069cbb007ab2f64ebaa8',
          },
          'linux-arm64': {
            name: 'basalt-v0.11.0-luma.1-linux-arm64.tar.gz',
            bytes: 120114093,
            sha256: 'c5d706d98f3cb281d11fef8e0d0e8cf5b63aab424b72bc2f1ac6d07188d50ccf',
          },
        },
      },
    },
    {
      runtimeId: BasaltCatalog.UPSTREAM_RUNTIME_ID,
      name: 'Basalt upstream (RTX 50 only)',
      repo: { owner: 'jesdga95', repo: 'basalt' },
      mainCards: [BasaltCatalog.BLACKWELL],
      description:
        'Cards: NVIDIA RTX 50 series only (Blackwell, compute capability 12.0), as the main card and as a second '
        + 'card; any older card is refused. Upstream\'s unmodified release: a C++/CUDA engine with its own '
        + 'OpenAI-compatible server, native on Windows and Linux. Loads only its own .basalt model packs: see the '
        + 'add-on models in the Models card. Windows output quality is not measured upstream.',
      requirementNote: 'An NVIDIA RTX 50 series card, a driver of the R580 branch or newer, and Python 3.10 to 3.13 for the install.',
      options: BasaltCatalog.BASE_OPTIONS,
      python: { minMinor: 10, maxMinor: 13 },
      release: {
        tag: 'v0.5.5',
        assets: {
          'win32-x64': {
            name: 'basalt-v0.5.5-windows-x64.zip',
            bytes: 67547512,
            sha256: '6302711b30d934aaa6b9bdde6250a34ae1f4a4dcc8b247da7993d353193b71fe',
          },
          'linux-x64': {
            name: 'basalt-v0.5.5-linux-x64.tar.gz',
            bytes: 69118625,
            sha256: '89da792322248de80d9866dea87f2869fe595ed8311008572405fd3cea5b9c08',
          },
        },
      },
    },
  ];

  static RELEASE_TAG = /^v?(\d+)\.(\d+)\.(\d+)(-luma\.\d+)?/;
  static LAST_PARALLEL_VERSION = [0, 6, 2];
  static RENAMED_KV = Object.freeze({ from: 'q4_0', to: 'nvfp4', since: [0, 8, 0] });

  static RUNTIME_IDS = BasaltCatalog.BUILDS.map((build) => build.runtimeId);

  static RUNTIME_ENTRIES = BasaltCatalog.BUILDS.map((build) => BasaltCatalog.runtimeEntry(build));

  static slotsFromPool(tag) {
    const order = BasaltCatalog._orderAgainst(tag, BasaltCatalog.LAST_PARALLEL_VERSION);
    if (order === null) return false;
    return order === 0 ? BasaltCatalog._isLumaBuild(tag) : order > 0;
  }

  static kvWord(tag, kv) {
    if (kv !== BasaltCatalog.RENAMED_KV.from) return kv;
    const order = BasaltCatalog._orderAgainst(tag, BasaltCatalog.RENAMED_KV.since);
    return order !== null && order >= 0 ? BasaltCatalog.RENAMED_KV.to : kv;
  }

  static _orderAgainst(tag, version) {
    const match = String(tag || '').match(BasaltCatalog.RELEASE_TAG);
    if (!match) return null;
    const parts = match.slice(1, 4).map(Number);
    const differs = parts.findIndex((part, index) => part !== version[index]);
    return differs === -1 ? 0 : parts[differs] - version[differs];
  }

  static _isLumaBuild(tag) {
    const match = String(tag || '').match(BasaltCatalog.RELEASE_TAG);
    return !!(match && match[4]);
  }

  static buildFor(runtimeId) {
    return BasaltCatalog.BUILDS.find((build) => build.runtimeId === runtimeId) || null;
  }

  static hasSleepEndpoint(runtimeId) {
    const build = BasaltCatalog.buildFor(runtimeId);
    return !!build && BasaltCatalog.SLEEP_OPTIONS.every((option) => build.options.includes(option));
  }

  static sourceUrl(build) {
    return `https://github.com/${build.repo.owner}/${build.repo.repo}`;
  }

  static platformsOf(build) {
    return Object.keys(build.release.assets);
  }

  static offeredOn(platformKey = BasaltCatalog.hostKey()) {
    return BasaltCatalog.BUILDS.some((build) => !!build.release.assets[platformKey]);
  }

  static releaseTag(build, platformKey = BasaltCatalog.hostKey()) {
    const asset = build.release.assets[platformKey];
    return (asset && asset.tag) || build.release.tag;
  }

  static releaseUrl(build, platformKey = BasaltCatalog.hostKey()) {
    return `${BasaltCatalog.sourceUrl(build)}/releases/tag/${BasaltCatalog.releaseTag(build, platformKey)}`;
  }

  static optionsFor(build, platformKey = BasaltCatalog.hostKey()) {
    if (platformKey !== BasaltCatalog.UNIFIED_MEMORY_HOST) return build.options;
    const sleepIds = BasaltCatalog.SLEEP_OPTIONS.map((option) => option.id);
    return build.options.filter((option) => !sleepIds.includes(option.id));
  }

  static mainCardsText(build) {
    const series = build.mainCards.map((card) => card.series);
    const listed = series.length > 1 ? `${series.slice(0, -1).join(', ')} or ${series[series.length - 1]}` : series[0];
    return `${listed} series`;
  }

  static assetFor(build, platformKey = BasaltCatalog.hostKey()) {
    const asset = build.release.assets[platformKey];
    if (!asset) return null;
    const tag = BasaltCatalog.releaseTag(build, platformKey);
    return {
      ...asset,
      tag,
      prerelease: !!asset.prerelease,
      releaseUrl: BasaltCatalog.releaseUrl(build, platformKey),
      url: `${BasaltCatalog.sourceUrl(build)}/releases/download/${tag}/${asset.name}`,
    };
  }

  static runtimeEntry(build, platformKey = BasaltCatalog.hostKey()) {
    return {
      id: build.runtimeId,
      name: build.name,
      kind: 'inference',
      framework: BasaltCatalog.FRAMEWORK_ID,
      frameworkName: BasaltCatalog.FRAMEWORK_NAME,
      acquisition: 'extension',
      description: build.description,
      platforms: BasaltCatalog.platformsOf(build),
      requiresHw: {
        kind: 'nvidia-cuda',
        cudaMajor: 13,
        gpuNameMatch: build.mainCards.map((card) => card.names).join('|'),
        gpuNameNote: `This build needs an NVIDIA ${BasaltCatalog.mainCardsText(build)} card as its main card; none was detected.`,
      },
      requirementNote: build.requirementNote,
      options: JSON.parse(JSON.stringify(BasaltCatalog.optionsFor(build, platformKey))),
      protocol: 'openai-compat',
      launchStyle: 'basalt',
      hub: { ...BasaltCatalog.HUB },
      modelKinds: ['basalt'],
      repo: { ...build.repo },
      manualSourceUrl: BasaltCatalog.sourceUrl(build),
      release: { tag: BasaltCatalog.releaseTag(build, platformKey) },
    };
  }
}

module.exports = BasaltCatalog;
