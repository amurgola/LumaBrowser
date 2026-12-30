const RuntimeCatalog = require('../../../core/shared/runtime/RuntimeCatalog');

class TrellisRuntimeCatalog extends RuntimeCatalog {
  static REPO = { owner: 'pwilkin', repo: 'trellis.cpp' };
  static KIND = '3d-inference';
  static BIN_NAMES = { win32: ['trellis-server.exe'], linux: ['trellis-server'] };

  static PREFERENCE = ['trellis-cuda', 'trellis-vulkan'];

  static RUNTIMES = [
    {
      id: 'trellis-cuda',
      name: 'trellis.cpp (CUDA)',
      kind: TrellisRuntimeCatalog.KIND,
      backend: 'cuda',
      description: 'NVIDIA GPU build. A textured model in a few minutes on a 16 GB card.',
      repo: TrellisRuntimeCatalog.REPO,
      assetPatterns: {
        'linux-x64': /^trellis-cuda-linux-x64\.tar\.gz$/i,
        'win32-x64': /^trellis-cuda-windows-x64\.zip$/i,
      },
      binaryNames: TrellisRuntimeCatalog.BIN_NAMES,
      requiresHw: { kind: 'nvidia-cuda', cudaMajor: 13 },
      requirementNote: 'Needs an NVIDIA GPU (RTX 20 series or newer) with a CUDA 13 driver.',
      sizeNote: '~720 MB (engine + CUDA runtime)',
    },
    {
      id: 'trellis-vulkan',
      name: 'trellis.cpp (Vulkan)',
      kind: TrellisRuntimeCatalog.KIND,
      backend: 'vulkan',
      description: 'Any modern GPU (AMD, Intel, NVIDIA) through Vulkan. Slower than CUDA on an NVIDIA card.',
      repo: TrellisRuntimeCatalog.REPO,
      assetPatterns: {
        'linux-x64': /^trellis-vulkan-linux-x64\.tar\.gz$/i,
        'win32-x64': /^trellis-vulkan-windows-x64\.zip$/i,
      },
      binaryNames: TrellisRuntimeCatalog.BIN_NAMES,
      requiresHw: null,
      sizeNote: '~16 MB',
    },
  ];

  static shared = new TrellisRuntimeCatalog();

  constructor(runtimes = TrellisRuntimeCatalog.RUNTIMES) {
    super(runtimes);
  }

  availableForHost() {
    return TrellisRuntimeCatalog.PREFERENCE.filter((id) => !!this.getAssetPattern(this.getById(id)));
  }
}

module.exports = TrellisRuntimeCatalog;
