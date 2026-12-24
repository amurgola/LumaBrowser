import ReadmeHtmlTable from './ReadmeHtmlTable.js';
import ReadmeList from './ReadmeList.js';
import ReadmeVault from './ReadmeVault.js';

export default class ReadmeBlocks {
  static PARAGRAPH_BREAK = /^\s*(?:#{1,6}\s|>|[-*+]\s+\S|1[.)]\s+\S)/;

  static CALLOUT = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i;

  static MAX_DEPTH = 8;

  constructor(inline, depth = 0) {
    this._inline = inline;
    this._depth = depth;
  }

  render(source) {
    this._collect(source);
    return this._out.map((block) => block.html).join('\n');
  }

  renderCompact(source) {
    this._collect(source);
    const paragraphs = this._out.filter((block) => block.text !== undefined);
    if (paragraphs.length === 1) paragraphs[0].html = paragraphs[0].text;
    return this._out.map((block) => block.html).join('');
  }

  _collect(source) {
    this._lines = source.split('\n');
    this._i = 0;
    this._out = [];
    if (this._depth > ReadmeBlocks.MAX_DEPTH) { this._emitParagraph(this._lines); return; }
    while (this._i < this._lines.length) this._renderNext();
  }

  _renderNext() {
    const line = this._lines[this._i];
    if (!line.trim()) { this._i++; return; }
    if (this._vaulted(line) || this._table(line) || this._heading(line)
      || this._rule(line) || this._quote(line) || this._list(line)) return;
    this._paragraph(line);
  }

  _emit(html) {
    this._out.push({ html });
  }

  _nested(source) {
    return new ReadmeBlocks(this._inline, this._depth + 1).renderCompact(source);
  }

  _vaulted(line) {
    if (!ReadmeVault.isTokenLine(line.trim())) return false;
    this._emit(line.trim());
    this._i++;
    return true;
  }

  _table(line) {
    if (!ReadmeBlocks._startsTable(line, this._lines[this._i + 1])) return false;
    const head = ReadmeBlocks._cellsOf(line);
    const aligns = ReadmeBlocks._cellsOf(this._lines[this._i + 1]).map(ReadmeBlocks._alignOf);
    this._i += 2;
    const rows = [];
    while (this._i < this._lines.length && this._lines[this._i].includes('|')) {
      rows.push(ReadmeBlocks._cellsOf(this._lines[this._i]));
      this._i++;
    }
    const row = (tag, cells) => `<tr>${head.map((_h, column) => this._cell(tag, cells[column], aligns[column])).join('')}</tr>`;
    this._emit(`<table class="ms-table"><thead>${row('th', head)}</thead><tbody>${rows.map((cells) => row('td', cells)).join('')}</tbody></table>`);
    return true;
  }

  static _startsTable(line, next) {
    return line.includes('|') && next !== undefined && /^[\s:|-]+$/.test(next) && next.includes('|') && next.includes('-');
  }

  static _cellsOf(row) {
    return row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  }

  static _alignOf(separator) {
    if (!separator.endsWith(':')) return '';
    return separator.startsWith(':') ? 'center' : 'right';
  }

  _cell(tag, raw, align) {
    return `<${tag}${ReadmeHtmlTable.alignClass(align)}>${this._inline.render(raw)}</${tag}>`;
  }

  _heading(line) {
    const match = /^\s*(#{1,6})(?:\s+(.*))?$/.exec(line);
    if (!match) return false;
    this._emitHeading(match[1].length, ReadmeBlocks._withoutClosingHashes(match[2] || ''));
    this._i++;
    return true;
  }

  _emitHeading(level, raw) {
    const html = this._inline.render(raw);
    if (html) this._emit(`<h${level} class="ms-h">${html}</h${level}>`);
  }

  static _withoutClosingHashes(raw) {
    const text = raw.trim();
    let end = text.length;
    while (end > 0 && text[end - 1] === '#') end--;
    return end === 0 || /\s/.test(text[end - 1]) ? text.slice(0, end) : text;
  }

  _rule(line) {
    if (!/^([-*_])\1{2,}$/.test(line.replace(/\s+/g, ''))) return false;
    this._emit('<hr class="ms-hr">');
    this._i++;
    return true;
  }

  _quote(line) {
    if (!/^\s*>/.test(line)) return false;
    const buf = [];
    while (this._i < this._lines.length && /^\s*>/.test(this._lines[this._i])) {
      buf.push(this._lines[this._i].replace(/^\s*>\s?/, ''));
      this._i++;
    }
    const callout = ReadmeBlocks.CALLOUT.exec(buf[0]);
    if (callout) buf[0] = `**${callout[1][0].toUpperCase()}${callout[1].slice(1).toLowerCase()}**${ReadmeVault.BREAK}`;
    this._emit(`<blockquote class="ms-quote">${this._nested(buf.join('\n'))}</blockquote>`);
    return true;
  }

  _list(line) {
    if (!ReadmeList.ITEM.test(line)) return false;
    const list = ReadmeList.read(this._lines, this._i);
    this._i = list.next;
    const items = list.items.map((item) => `<li>${this._nested(ReadmeBlocks._taskBox(item))}</li>`).join('');
    const start = list.ordered && list.number !== 1 ? ` start="${list.number}"` : '';
    const tag = list.ordered ? 'ol' : 'ul';
    this._emit(`<${tag} class="ms-list"${start}>${items}</${tag}>`);
    return true;
  }

  static _taskBox(item) {
    return item.replace(/^\[([ xX])\]\s+/, (_m, mark) => (mark === ' ' ? '\u2610 ' : '\u2611 '));
  }

  _paragraph(line) {
    const buf = [line];
    this._i++;
    while (this._i < this._lines.length && this._lines[this._i].trim()) {
      const next = this._lines[this._i];
      const underline = /^\s*(=|-)\1+\s*$/.exec(next);
      if (underline) { this._i++; this._emitHeading(underline[1] === '=' ? 1 : 2, buf.join(' ')); return; }
      if (this._endsParagraph(next)) break;
      buf.push(next);
      this._i++;
    }
    this._emitParagraph(buf);
  }

  _endsParagraph(line) {
    return ReadmeBlocks.PARAGRAPH_BREAK.test(line) || ReadmeVault.isTokenLine(line.trim())
      || ReadmeBlocks._startsTable(line, this._lines[this._i + 1]);
  }

  _emitParagraph(lines) {
    const source = lines.map((line) => (/ {2}$/.test(line) ? line + ReadmeVault.BREAK : line)).join('\n');
    const text = this._inline.render(source);
    if (text) this._out.push({ html: `<p class="ms-p">${text}</p>`, text });
  }
}
