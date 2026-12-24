const DownloadOrigin = require('../../downloads/DownloadOrigin');
const ModelDownloadRequest = require('./ModelDownloadRequest');
const DownloadCenter = require('../../downloads/DownloadCenter');

class LlmModelDownloads {
  static CHANNEL = 'core.llmServer.modelEvent';
  static MODEL = 'model';

  static register({ list, slot, downloader }) {
    return list.channel(LlmModelDownloads.CHANNEL, {
      cancel: () => slot.cancel(),
      pause: () => slot.pause(),
      busy: () => slot.busy,
      operations: {
        [LlmModelDownloads.MODEL]: {
          start: (args, send, { signal = null } = {}) => downloader.download(args, send, { signal }),
          describe: (args) => LlmModelDownloads.describe(args),
        },
      },
    });
  }

  static registered(list = DownloadCenter.shared().models) {
    return list.channelNamed(LlmModelDownloads.CHANNEL);
  }

  static describe(args) {
    if (args && args.mlx && args.repoId) return { filename: String(args.repoId), ...DownloadOrigin.huggingFaceRepo(args.repoId) };
    const request = ModelDownloadRequest.from(args);
    return { filename: request.file || '', ...DownloadOrigin.ofLink(request.url) };
  }
}

module.exports = LlmModelDownloads;
