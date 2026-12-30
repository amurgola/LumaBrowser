export default class StreamingMarkdown {
  static PARTIAL_FENCE_RE = /\n?[ \t]*`{1,2}$/;

  static RULE_RE = /^\|[ \t:|-]+\|[ \t]*$/;

  static RULE_START_RE = /^\|[ \t:|-]*$/;

  static close(md) {
    const text = String(md || '');
    const cut = text.lastIndexOf('\n') + 1;
    const last = text.slice(cut);
    if ((text.match(/```/g) || []).length % 2 === 1) {
      if (/^[ \t]*```[\w+-]*$/.test(last)) return StreamingMarkdown.close(text.slice(0, cut));
      const body = text.replace(StreamingMarkdown.PARTIAL_FENCE_RE, '');
      return body + (body.endsWith('\n') ? '```' : '\n```');
    }
    if (/^[ \t]*`{1,2}$/.test(last)) return text.slice(0, cut);
    return StreamingMarkdown._closeTable(text.slice(0, cut), StreamingMarkdown._closeInline(last));
  }

  static _closeTable(before, last) {
    const lines = before ? before.slice(0, -1).split('\n') : [];
    let start = lines.length;
    while (start > 0 && lines[start - 1].startsWith('|')) start--;
    const block = lines.slice(start);
    const withoutBlock = lines.slice(0, start).map((line) => line + '\n').join('');
    const inTable = block.length >= 2 && StreamingMarkdown.RULE_RE.test(block[1]);
    if (last.startsWith('|')) {
      if (inTable) return before + StreamingMarkdown._closeRow(last);
      if (block.length === 0) return before;
      if (block.length === 1 && StreamingMarkdown.RULE_START_RE.test(last)) return withoutBlock;
      return before + last;
    }
    if (block.length === 1 && last.trim() === '') return withoutBlock;
    return before + last;
  }

  static _closeRow(line) {
    const row = line.replace(/[ \t]+$/, '');
    if (row === '|') return '';
    return row.endsWith('|') ? row : row + ' |';
  }

  static _closeInline(line) {
    const out = line.replace(/\[([^\]\n]*)\]\([^)\s]*$/, '$1');
    if ((out.replace(/```/g, '').match(/`/g) || []).length % 2 === 1) return out.endsWith('`') ? out.slice(0, -1) : out + '`';
    const outsideCode = out.replace(/`[^`]*`/g, '');
    if ((outsideCode.match(/\*\*/g) || []).length % 2 === 0) return out.replace(/(^|\s)\*$/, '$1');
    if (/\*\*\s*$/.test(out)) return out.replace(/\*\*\s*$/, '');
    return out.replace(/\*?\s*$/, '') + '**';
  }
}
