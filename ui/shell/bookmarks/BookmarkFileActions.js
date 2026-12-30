export default class BookmarkFileActions {
  constructor({ tree }) {
    this._tree = tree;
  }

  async importFile() {
    const result = await BookmarkFileActions._call('importFile');
    if (result.canceled) return null;
    if (!result.success) return BookmarkFileActions._failure('The bookmarks were not imported.', result.error);
    if (result.bookmarks || result.folders) await this._tree.reload();
    return { kind: 'ok', text: BookmarkFileActions.importSummary(result) };
  }

  async exportFile() {
    const result = await BookmarkFileActions._call('exportFile');
    if (result.canceled) return null;
    if (!result.success) return BookmarkFileActions._failure('The bookmarks were not exported.', result.error);
    return { kind: 'ok', text: `Bookmarks saved to ${result.path}` };
  }

  static importSummary({ bookmarks = 0, folders = 0, duplicates = 0, refused = 0 }) {
    const { counted } = BookmarkFileActions;
    if (!bookmarks && !folders && !duplicates && !refused) return 'There are no bookmarks in this file.';
    const added = [bookmarks && counted(bookmarks, 'bookmark'), folders && counted(folders, 'folder')].filter(Boolean);
    const skipped = [
      duplicates && `${duplicates.toLocaleString()} you already have`,
      refused && `${refused.toLocaleString()} that only ${refused === 1 ? 'works' : 'work'} in the other browser`,
    ].filter(Boolean);
    return `${added.length ? `Added ${added.join(' and ')}.` : 'Nothing new to add.'}${skipped.length ? ` Skipped ${skipped.join(' and ')}.` : ''}`;
  }

  static counted(count, noun) {
    return `${count.toLocaleString()} ${noun}${count === 1 ? '' : 's'}`;
  }

  static async _call(name) {
    try { return await window.bookmarksAPI[name](); } catch (err) { return { success: false, error: err.message }; }
  }

  static _failure(what, reason) {
    return { kind: 'bad', title: what, text: reason || '' };
  }
}
