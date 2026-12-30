const path = require('path');
const DownloadOrigin = require('../../downloads/DownloadOrigin');
const DownloadCenter = require('../../downloads/DownloadCenter');

class ImageModelDownloads {
  static CHANNEL = 'core.imageServer.modelEvent';

  static register({ list, slot, installer, importer, loras, loraInstaller }) {
    const named = (start, describe) => ({ start, describe });
    return list.channel(ImageModelDownloads.CHANNEL, {
      cancel: () => slot.cancel(),
      busy: () => slot.busy,
      operations: {
        downloadModel: named((args, send) => installer.install(args, send), (args) => ({ filename: String((args && args.id) || '') })),
        importModelFromUrl: named((args, send) => importer.fromUrl(args, send), (args) => ({ filename: String((args && args.name) || ''), ...DownloadOrigin.ofLink(args && args.url) })),
        importModelFromRepo: named((args, send) => importer.fromRepo(args, send), (args) => ImageModelDownloads.repo(args)),
        importModelFromCivitai: named((args, send) => importer.fromCivitai(args, send), (args) => ImageModelDownloads.civitai(args)),
        downloadLora: named((args, send) => loras.download(args, send), (args) => ({ filename: String((args && args.id) || '') })),
        importLoraFromCivitai: named((args, send) => loraInstaller.install(args, send), (args) => ImageModelDownloads.civitai(args)),
      },
    });
  }

  static registered(list = DownloadCenter.shared().models) {
    return list.channelNamed(ImageModelDownloads.CHANNEL);
  }

  static repo(args = {}) {
    const given = args || {};
    return { ...DownloadOrigin.ofLink(given.url), ...(given.file ? { filename: path.posix.basename(String(given.file)) } : {}) };
  }

  static civitai(args = {}) {
    const given = args || {};
    return given.url ? { ...DownloadOrigin.ofLink(given.url), origin: DownloadOrigin.CIVITAI } : DownloadOrigin.civitaiModel(given.modelId, given.versionId);
  }
}

module.exports = ImageModelDownloads;
