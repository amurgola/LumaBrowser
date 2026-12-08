class PdfParagraphs {
  static SAME_LINE_SHARE = 0.5;
  static PARAGRAPH_GAP_FACTOR = 1.25;
  static HEIGHT_CHANGE_SHARE = 0.15;
  static SHORT_LINE_SHARE = 0.15;
  static WORD_GAP_SHARE = 0.15;
  static DEFAULT_HEIGHT = 10;

  static join(items) {
    const lines = PdfParagraphs._lines(items || []);
    return PdfParagraphs._paragraphs(lines).join('\n\n');
  }

  static _lines(items) {
    const lines = [];
    let current = null;
    for (const item of items) {
      if (!item || typeof item.str !== 'string') continue;
      if (!item.str.trim()) {
        if (current && item.hasEOL) current.ended = true;
        else if (current) current.text += ' ';
        continue;
      }
      if (!current || PdfParagraphs._startsNewLine(current, item)) {
        current = PdfParagraphs._newLine(item);
        lines.push(current);
      }
      PdfParagraphs._append(current, item);
      if (item.hasEOL) current.ended = true;
    }
    return lines
      .map((line) => ({ ...line, text: line.text.replace(/\s+/g, ' ').trim() }))
      .filter((line) => line.text);
  }

  static _newLine(item) {
    const x = PdfParagraphs._x(item);
    return { y: PdfParagraphs._y(item), height: PdfParagraphs._height(item), startX: x, endX: x, text: '', ended: false };
  }

  static _startsNewLine(line, item) {
    if (line.ended) return true;
    const y = PdfParagraphs._y(item);
    if (line.y == null || y == null) return false;
    return Math.abs(y - line.y) > PdfParagraphs.SAME_LINE_SHARE * Math.max(line.height, PdfParagraphs._height(item));
  }

  static _append(line, item) {
    const x = PdfParagraphs._x(item);
    const gapped = line.text && line.endX != null && x != null && x - line.endX > PdfParagraphs._height(item) * PdfParagraphs.WORD_GAP_SHARE;
    if (gapped && !/\s$/.test(line.text) && !/^\s/.test(item.str)) line.text += ' ';
    line.text += item.str;
    line.height = Math.max(line.height, PdfParagraphs._height(item));
    if (x != null && Number.isFinite(item.width)) line.endX = Math.max(line.endX == null ? -Infinity : line.endX, x + item.width);
  }

  static _paragraphs(lines) {
    const usualGap = PdfParagraphs._usualGap(lines);
    const paragraphs = [];
    let current = null;
    lines.forEach((line, index) => {
      if (current && PdfParagraphs._breaksBefore(current, lines[index - 1], line, usualGap)) {
        paragraphs.push(current.text);
        current = null;
      }
      current = PdfParagraphs._extend(current, line);
    });
    if (current) paragraphs.push(current.text);
    return paragraphs;
  }

  static _extend(paragraph, line) {
    if (!paragraph) return { text: line.text, lines: 1, rightEdge: line.endX };
    return {
      text: PdfParagraphs._joinLine(paragraph.text, line.text),
      lines: paragraph.lines + 1,
      rightEdge: PdfParagraphs._max(paragraph.rightEdge, line.endX),
    };
  }

  static _usualGap(lines) {
    const gaps = [];
    for (let i = 1; i < lines.length; i++) {
      const gap = PdfParagraphs._gap(lines[i - 1], lines[i]);
      if (gap > 0) gaps.push(gap);
    }
    if (!gaps.length) return null;
    gaps.sort((a, b) => a - b);
    return gaps[Math.floor(gaps.length / 2)];
  }

  static _breaksBefore(paragraph, previous, line, usualGap) {
    const gap = PdfParagraphs._gap(previous, line);
    if (gap != null && (gap < 0 || (usualGap != null && gap > usualGap * PdfParagraphs.PARAGRAPH_GAP_FACTOR))) return true;
    if (Math.abs(previous.height - line.height) > PdfParagraphs.HEIGHT_CHANGE_SHARE * Math.max(previous.height, line.height)) return true;
    return PdfParagraphs._endsShort(paragraph, previous);
  }

  static _endsShort(paragraph, previous) {
    if (paragraph.lines < 2 || paragraph.rightEdge == null || previous.endX == null || previous.startX == null) return false;
    const width = paragraph.rightEdge - previous.startX;
    return width > 0 && paragraph.rightEdge - previous.endX > width * PdfParagraphs.SHORT_LINE_SHARE;
  }

  static _gap(previous, line) {
    if (previous.y == null || line.y == null) return null;
    return previous.y - line.y;
  }

  static _joinLine(paragraph, text) {
    if (/\p{L}-$/u.test(paragraph) && /^\p{L}/u.test(text)) return paragraph + text;
    return `${paragraph} ${text}`;
  }

  static _max(a, b) {
    if (a == null) return b;
    if (b == null) return a;
    return Math.max(a, b);
  }

  static _x(item) {
    return item.transform ? item.transform[4] : null;
  }

  static _y(item) {
    return item.transform ? item.transform[5] : null;
  }

  static _height(item) {
    const height = Number(item.height) || (item.transform ? Math.abs(item.transform[3]) : 0);
    return height > 0 ? height : PdfParagraphs.DEFAULT_HEIGHT;
  }
}

module.exports = PdfParagraphs;
