const fs = require('fs');
const BookmarkFileParser = require('./file/BookmarkFileParser');
const BookmarkFileWriter = require('./file/BookmarkFileWriter');
const BookmarkMerge = require('./file/BookmarkMerge');

class BookmarkFiles {
  constructor(bookmarkService, { files = fs.promises } = {}) {
    this._bookmarks = bookmarkService;
    this._files = files;
  }

  async importFrom(filePath) {
    return this.importText(await this._files.readFile(filePath, 'utf8'));
  }

  importText(text) {
    const { additions, ...counts } = BookmarkMerge.plan(BookmarkFileParser.parse(text), this._bookmarks.getTree());
    this._bookmarks.addTrees(additions);
    return counts;
  }

  async exportTo(filePath) {
    await this._files.writeFile(filePath, BookmarkFileWriter.write(this._bookmarks.getTree()), 'utf8');
  }
}

module.exports = BookmarkFiles;
