export default class ShowModelEvent {
  static NAME = 'luma-show-model';

  static _unheard = new WeakMap();

  static dispatch(win, path) {
    if (!path) return;
    ShowModelEvent._unheard.set(win, String(path));
    win.dispatchEvent(new CustomEvent(ShowModelEvent.NAME, { detail: { path: String(path) } }));
  }

  static listen(win, fn) {
    win.addEventListener(ShowModelEvent.NAME, (event) => {
      const path = event && event.detail && event.detail.path;
      if (!path) return;
      ShowModelEvent._unheard.delete(win);
      fn(path);
    });
    ShowModelEvent._takeUnheard(win, fn);
  }

  static _takeUnheard(win, fn) {
    const path = ShowModelEvent._unheard.get(win);
    if (!path) return;
    ShowModelEvent._unheard.delete(win);
    fn(path);
  }
}
