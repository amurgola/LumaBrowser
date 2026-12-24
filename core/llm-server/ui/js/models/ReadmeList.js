import ReadmeVault from './ReadmeVault.js';

export default class ReadmeList {
  static ITEM = /^(\s*)([-*+]|\d{1,9}[.)])(\s+|$)(.*)$/;

  static NEST_INDENT = 2;

  static read(lines, start) {
    const first = ReadmeList.ITEM.exec(lines[start]);
    const list = { ordered: ReadmeList._ordered(first), number: parseInt(first[2], 10), items: [], next: start };
    const indent = first[1].length;
    while (ReadmeList._startsSibling(lines[list.next], list.ordered, indent)) {
      ReadmeList._readItem(lines, list, indent);
      ReadmeList._skipBlankLinesBeforeSibling(lines, list, indent);
    }
    return list;
  }

  static _ordered(match) {
    return /\d/.test(match[2]);
  }

  static _startsSibling(line, ordered, indent) {
    const match = line === undefined ? null : ReadmeList.ITEM.exec(line);
    return !!match && ReadmeList._ordered(match) === ordered && match[1].length < indent + ReadmeList.NEST_INDENT;
  }

  static _readItem(lines, list, indent) {
    const [, lead, marker, gap, text] = ReadmeList.ITEM.exec(lines[list.next]);
    const contentIndent = lead.length + marker.length + Math.min(gap.length, 4);
    const body = [text];
    list.next++;
    while (ReadmeList._continuesItem(lines, list.next, indent)) {
      body.push(ReadmeList._dedent(lines[list.next], contentIndent));
      list.next++;
    }
    list.items.push(body.join('\n'));
  }

  static _continuesItem(lines, index, indent) {
    const line = lines[index];
    if (line === undefined) return false;
    if (!line.trim()) return ReadmeList._isIndented(lines[ReadmeList._nextTextLine(lines, index)], indent);
    if (ReadmeList._isIndented(line, indent)) return true;
    return !!lines[index - 1].trim() && !ReadmeList._startsBlock(line);
  }

  static _isIndented(line, indent) {
    return line !== undefined && /^\s*/.exec(line)[0].length >= indent + ReadmeList.NEST_INDENT;
  }

  static _startsBlock(line) {
    return ReadmeList.ITEM.test(line) || /^\s*(?:#{1,6}\s|>|\||([-*_])\s*\1\s*\1)/.test(line) || ReadmeVault.isTokenLine(line.trim());
  }

  static _nextTextLine(lines, index) {
    let next = index;
    while (next < lines.length && !lines[next].trim()) next++;
    return next;
  }

  static _dedent(line, count) {
    return line.slice(Math.min(count, /^\s*/.exec(line)[0].length));
  }

  static _skipBlankLinesBeforeSibling(lines, list, indent) {
    const next = ReadmeList._nextTextLine(lines, list.next);
    if (ReadmeList._startsSibling(lines[next], list.ordered, indent)) list.next = next;
  }
}
