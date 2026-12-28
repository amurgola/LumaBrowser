const fs = require('fs');
const path = require('path');

class WakeSpotterConfig {
  static PHRASE = 'Hey Luma';
  static KEYWORD = 'HEY_LUMA';
  static PRONUNCIATIONS = ['HH EY1 L UW1 M AH0', 'EY1 L UW1 M AH0', 'HH EY0 L UW1 M AH0', 'HH EH1 L UW1 M AH0', 'HH EY1 L UW1 M AA1', 'OW2 K EY1 L UW1 M AH0'];
  static STOP_KEYWORD = 'LUMA_STOP';
  static STOP_PRONUNCIATIONS = ['L UW1 M AH0 S T AA1 P', 'L UW1 M AA1 S T AA1 P'];
  static KEYWORDS_FILE = 'luma-keywords.txt';
  static KEYWORDS_SCORE = 2.0;
  static KEYWORDS_THRESHOLD = 0.15;
  static SAMPLE_RATE = 16000;

  static build(entry, modelDir) {
    const inDir = (file) => path.join(modelDir, file);
    return {
      featConfig: { sampleRate: WakeSpotterConfig.SAMPLE_RATE, featureDim: 80 },
      modelConfig: {
        transducer: { encoder: inDir(entry.files.encoder), decoder: inDir(entry.files.decoder), joiner: inDir(entry.files.joiner) },
        tokens: inDir(entry.files.tokens),
        numThreads: 1,
        provider: 'cpu',
        debug: 0,
      },
      maxActivePaths: 4,
      numTrailingBlanks: 1,
      keywordsScore: WakeSpotterConfig.KEYWORDS_SCORE,
      keywordsThreshold: WakeSpotterConfig.KEYWORDS_THRESHOLD,
      keywordsFile: inDir(WakeSpotterConfig.KEYWORDS_FILE),
    };
  }

  static writeKeywords(modelDir, fsLike = fs) {
    const lines = [
      ...WakeSpotterConfig.PRONUNCIATIONS.map((phones) => `${phones} @${WakeSpotterConfig.KEYWORD}`),
      ...WakeSpotterConfig.STOP_PRONUNCIATIONS.map((phones) => `${phones} @${WakeSpotterConfig.STOP_KEYWORD}`),
    ];
    fsLike.writeFileSync(path.join(modelDir, WakeSpotterConfig.KEYWORDS_FILE), `${lines.join('\n')}\n`);
  }

  static isInstalled(entry, modelDir, fsLike = fs) {
    return Object.values(entry.files).every((file) => fsLike.existsSync(path.join(modelDir, file)));
  }
}

module.exports = WakeSpotterConfig;
