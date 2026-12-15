export default class BacklinksPanel {
  static STATE = { backlinkRows: [], backlinkCount: '', hasBacklinks: false };

  constructor(view) {
    this._view = view;
  }

  show(backlinks) {
    this._view.set({
      backlinkRows: backlinks.map((link) => ({ path: link.path, title: link.title, line: link.line })),
      backlinkCount: backlinks.length ? String(backlinks.length) : '',
      hasBacklinks: backlinks.length > 0,
    }).flush();
  }
}
