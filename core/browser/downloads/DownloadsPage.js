const path = require('path');
const LumaPageFolder = require('../LumaPageFolder');

class DownloadsPage {
  static HOST = 'downloads';
  static URL = 'luma://downloads/';
  static TITLE = 'Downloads';
  static DIR = path.join(__dirname, '..', '..', '..', 'ui', 'downloads');
  static INDEX = 'downloads.html';

  static isDownloads(url) {
    return /^luma:\/\/downloads(\/|$)/i.test(String(url || ''));
  }

  static routes() {
    return DownloadsPage._folder().routes();
  }

  static serve(url, fetchFile) {
    return DownloadsPage._folder().serve(url, fetchFile);
  }

  static _folder() {
    return new LumaPageFolder({ host: DownloadsPage.HOST, dir: DownloadsPage.DIR, index: DownloadsPage.INDEX });
  }
}

module.exports = DownloadsPage;
