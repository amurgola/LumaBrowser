class MemoryBlock {
  static BUDGET_CHARS = 6000;
  static ID_PREFIX = 'm';

  static render(memories, { budgetChars = MemoryBlock.BUDGET_CHARS, searchable = true } = {}) {
    const lines = MemoryBlock._linesWithin(memories || [], budgetChars);
    const hidden = (memories || []).length - lines.length;
    return { text: MemoryBlock._text(lines, hidden, searchable), shown: lines.length, hidden };
  }

  static idOf(memory) {
    return MemoryBlock.ID_PREFIX + memory.id;
  }

  static parseId(value) {
    const match = /^m?(\d+)$/i.exec(String(value == null ? '' : value).trim());
    return match ? Number(match[1]) : null;
  }

  static line(memory) {
    return `- [${MemoryBlock.idOf(memory)}] ${MemoryBlock._date(memory.created)}: ${memory.text}`;
  }

  static _linesWithin(memories, budgetChars) {
    const lines = [];
    let used = 0;
    for (const memory of memories) {
      const line = MemoryBlock.line(memory);
      if (used + line.length > budgetChars) break;
      lines.push(line);
      used += line.length + 1;
    }
    return lines;
  }

  static _text(lines, hidden, searchable) {
    const body = lines.length ? lines : ['(nothing is saved yet)'];
    const left = `${hidden} older ${hidden === 1 ? 'entry is' : 'entries are'} not listed here.`;
    const more = hidden > 0 ? [`(${left}${searchable ? ' Call search_memory to look through them.' : ''})`] : [];
    return ['<memory>', 'What the user asked to have remembered, newest first (id, date saved):', ...body, ...more, '</memory>'].join('\n');
  }

  static _date(created) {
    const date = new Date(Number(created) || 0);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
}

module.exports = MemoryBlock;
