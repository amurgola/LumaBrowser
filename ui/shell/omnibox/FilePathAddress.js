export default class FilePathAddress {
  static PAGE = 'luma://files/';
  static PATH = /^(~$|~[\\/]|\/(?!\/)|[a-z]:[\\/]|\\\\[^\\])/i;

  static isPath(text) {
    return FilePathAddress.PATH.test(String(text || '').trim());
  }

  static toUrl(text) {
    return `${FilePathAddress.PAGE}?path=${encodeURIComponent(String(text).trim())}`;
  }

  static pathOf(url) {
    if (!/^luma:\/\/files([/?#]|$)/i.test(String(url || ''))) return null;
    try { return new URL(url).searchParams.get('path'); } catch (_) { return null; }
  }
}
