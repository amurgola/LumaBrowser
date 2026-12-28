const MediaModelCatalog = require('../media-shared/MediaModelCatalog');

const MB = 1024 * 1024;

class WakeModelCatalog extends MediaModelCatalog {
  static BASE_URL = 'https://github.com/k2-fsa/sherpa-onnx/releases/download/kws-models';
  static MODEL_ID = 'kws-zipformer-zh-en-3m';

  static ENTRIES = [
    {
      id: WakeModelCatalog.MODEL_ID,
      engine: 'sherpa',
      archive: 'sherpa-onnx-kws-zipformer-zh-en-3M-2025-12-20.tar.bz2',
      name: 'Wake word (Zipformer 3M)',
      sizeBytes: 32 * MB,
      files: {
        encoder: 'encoder-epoch-13-avg-2-chunk-16-left-64.onnx',
        decoder: 'decoder-epoch-13-avg-2-chunk-16-left-64.onnx',
        joiner: 'joiner-epoch-13-avg-2-chunk-16-left-64.onnx',
        tokens: 'tokens.txt',
      },
    },
  ];

  constructor() {
    super(WakeModelCatalog.ENTRIES);
  }

  model() {
    return this.getById(WakeModelCatalog.MODEL_ID);
  }

  downloadUrl(entry) {
    return `${WakeModelCatalog.BASE_URL}/${entry.archive}`;
  }
}

module.exports = WakeModelCatalog;
