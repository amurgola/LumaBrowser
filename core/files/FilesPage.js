const path = require('path');
const LumaPageFolder = require('../browser/LumaPageFolder');

class FilesPage {
  static HOST = 'files';
  static URL = 'luma://files/';
  static TITLE = 'Files';
  static DIR = path.join(__dirname, '..', '..', 'ui', 'files');
  static INDEX = 'files.html';

  static isFiles(url) {
    return /^luma:\/\/files([/?#]|$)/i.test(String(url || ''));
  }

  static url({ path: folder = null, select = null } = {}) {
    const query = new URLSearchParams();
    if (folder) query.set('path', folder);
    if (select) query.set('select', select);
    const text = query.toString();
    return text ? `${FilesPage.URL}?${text}` : FilesPage.URL;
  }

  static routes() {
    return FilesPage._folder().routes();
  }

  static serve(url, fetchFile) {
    return FilesPage._folder().serve(url, fetchFile);
  }

  static _folder() {
    return new LumaPageFolder({ host: FilesPage.HOST, dir: FilesPage.DIR, index: FilesPage.INDEX });
  }
}

module.exports = FilesPage;
