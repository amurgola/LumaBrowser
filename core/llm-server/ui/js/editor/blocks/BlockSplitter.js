const FENCE = /^\s{0,3}(`{3,}|~{3,})/;
const HEADING = /^\s{0,3}#{1,6}(\s|$)/;
const RULE = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const LIST = /^\s*([-*+]|\d{1,9}[.)])(\s|$)/;
const QUOTE = /^\s{0,3}>/;
const TABLE = /^\s*\|/;
const BLANK = /^\s*$/;
const BLANK_BREAK = /\n\s*\n/;
const TAKES = {
  paragraph: ['paragraph'],
  list: ['list', 'paragraph'],
  quote: ['quote', 'paragraph'],
  table: ['table'],
};

export default class BlockSplitter {
  static KINDS = ['paragraph', 'heading', 'list', 'quote', 'code', 'table', 'rule'];

  static split(text) {
    const leading = [];
    const groups = BlockSplitter._groups(String(text == null ? '' : text).split('\n'), leading);
    if (!groups.length) return [{ kind: 'paragraph', text: leading.join('\n'), separator: '' }];
    return groups.map((group, index) => ({
      kind: group.kind,
      text: (index === 0 ? [...leading, ...group.lines] : group.lines).join('\n'),
      separator: group.gap.map((line) => `\n${line}`).join('') + (index < groups.length - 1 ? '\n' : ''),
    }));
  }

  static join(blocks) {
    return blocks.map((block) => block.text + block.separator).join('');
  }

  static hasBlankBreak(blocks) {
    return blocks.some((block) => BLANK_BREAK.test(block.separator));
  }

  static isBlank(text) {
    return BLANK.test(text);
  }

  static kindOf(line) {
    if (FENCE.test(line)) return 'code';
    if (HEADING.test(line)) return 'heading';
    if (RULE.test(line)) return 'rule';
    if (QUOTE.test(line)) return 'quote';
    if (LIST.test(line)) return 'list';
    if (TABLE.test(line)) return 'table';
    return 'paragraph';
  }

  static isClosedFence(text) {
    const lines = text.split('\n');
    const opening = lines[0].match(FENCE);
    return !!opening && lines.slice(1).some((line) => BlockSplitter._closes(line, opening[1]));
  }

  static _groups(lines, leading) {
    const groups = [];
    let open = null;
    let fence = '';
    for (const line of lines) {
      if (fence) {
        open.lines.push(line);
        if (BlockSplitter._closes(line, fence)) { fence = ''; open = null; }
      } else if (BLANK.test(line)) {
        if (groups.length) groups[groups.length - 1].gap.push(line); else leading.push(line);
        open = null;
      } else {
        const kind = BlockSplitter.kindOf(line);
        if (open && TAKES[open.kind] && TAKES[open.kind].includes(kind)) { open.lines.push(line); continue; }
        open = { kind, lines: [line], gap: [] };
        groups.push(open);
        if (kind === 'code') fence = line.match(FENCE)[1];
        else if (kind === 'heading' || kind === 'rule') open = null;
      }
    }
    return groups;
  }

  static _closes(line, fence) {
    const match = line.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
    return !!match && match[1][0] === fence[0] && match[1].length >= fence.length;
  }
}
