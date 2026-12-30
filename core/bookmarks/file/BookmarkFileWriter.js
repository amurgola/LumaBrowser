class BookmarkFileWriter {
  static HEADER = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<!-- This is an automatically generated file.',
    '     It will be read and overwritten.',
    '     DO NOT EDIT! -->',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>Bookmarks</TITLE>',
    '<H1>Bookmarks</H1>',
  ];

  static TOOLBAR_TITLE = 'Bookmarks bar';

  static INDENT = '    ';

  static ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  static write(nodes) {
    const toolbar = { type: 'folder', title: BookmarkFileWriter.TOOLBAR_TITLE, children: nodes, toolbar: true };
    const lines = [...BookmarkFileWriter.HEADER, '<DL><p>'];
    BookmarkFileWriter._writeNode(toolbar, 1, lines);
    lines.push('</DL><p>');
    return `${lines.join('\n')}\n`;
  }

  static _writeNode(node, depth, lines) {
    if (node.type === 'folder') BookmarkFileWriter._writeFolder(node, depth, lines);
    else lines.push(`${BookmarkFileWriter._indent(depth)}<DT><A HREF="${BookmarkFileWriter._escape(node.url)}"${BookmarkFileWriter._addDate(node)}>${BookmarkFileWriter._escape(node.title)}</A>`);
  }

  static _writeFolder(folder, depth, lines) {
    const indent = BookmarkFileWriter._indent(depth);
    const toolbar = folder.toolbar ? ' PERSONAL_TOOLBAR_FOLDER="true"' : '';
    lines.push(`${indent}<DT><H3${BookmarkFileWriter._addDate(folder)}${toolbar}>${BookmarkFileWriter._escape(folder.title)}</H3>`);
    lines.push(`${indent}<DL><p>`);
    for (const child of folder.children || []) BookmarkFileWriter._writeNode(child, depth + 1, lines);
    lines.push(`${indent}</DL><p>`);
  }

  static _indent(depth) {
    return BookmarkFileWriter.INDENT.repeat(depth);
  }

  static _addDate({ createdAt }) {
    const milliseconds = Date.parse(createdAt);
    return Number.isNaN(milliseconds) ? '' : ` ADD_DATE="${Math.floor(milliseconds / 1000)}"`;
  }

  static _escape(text) {
    return String(text || '').replace(/[\r\n]+/g, ' ').replace(/[&<>"']/g, (character) => BookmarkFileWriter.ESCAPES[character]);
  }
}

module.exports = BookmarkFileWriter;
