export default class FilesAddress {
  constructor(win) {
    this._win = win;
  }

  read() {
    const query = new URLSearchParams(this._win.location.search);
    return { path: query.get('path'), select: query.get('select') };
  }

  push(folder) {
    if (this.read().path === folder) return;
    this._win.history.pushState(null, '', FilesAddress._url(folder));
  }

  replace(folder) {
    this._win.history.replaceState(null, '', FilesAddress._url(folder));
  }

  onChange(listener) {
    this._win.addEventListener('popstate', () => listener(this.read()));
  }

  static _url(folder) {
    return `?path=${encodeURIComponent(folder)}`;
  }
}
