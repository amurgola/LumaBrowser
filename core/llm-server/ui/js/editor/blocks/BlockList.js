import BlockSplitter from './BlockSplitter.js';

const LEADING_BLANK_LINES = /^(?:[^\S\n]*\n)+/;

export default class BlockList {
  constructor(text = '') {
    this._nextId = 1;
    this.blocks = BlockSplitter.split(text).map((part) => this._block(part));
  }

  get text() {
    return BlockSplitter.join(this.blocks);
  }

  get length() {
    return this.blocks.length;
  }

  indexOf(id) {
    return this.blocks.findIndex((block) => block.id === id);
  }

  byId(id) {
    return this.blocks[this.indexOf(id)] || null;
  }

  textBefore(id) {
    return BlockSplitter.join(this.blocks.slice(0, this.indexOf(id)));
  }

  textAfter(id) {
    const index = this.indexOf(id);
    return this.blocks[index].separator + BlockSplitter.join(this.blocks.slice(index + 1));
  }

  setText(id, text) {
    this.byId(id).text = text;
  }

  settle(id) {
    const index = this.indexOf(id);
    const block = this.blocks[index];
    if (BlockSplitter.isBlank(block.text) && this.blocks.length > 1) {
      this._dropBlank(index);
      return [];
    }
    const parts = BlockSplitter.split(block.text);
    parts[parts.length - 1].separator += block.separator;
    if (index > 0) this._moveLeadingBlankLines(parts[0], this.blocks[index - 1]);
    return this._replace(index, parts).map((placed) => placed.id);
  }

  breakAt(id, caret) {
    const index = this.indexOf(id);
    const block = this.blocks[index];
    const parts = BlockSplitter.split(block.text);
    if (!BlockSplitter.hasBlankBreak(parts)) return null;
    parts[parts.length - 1].separator += block.separator;
    const landing = BlockList._landing(parts, caret);
    const placed = this._replace(index, parts);
    return { id: placed[landing.part].id, caret: landing.caret };
  }

  joinWithPrevious(id) {
    const index = this.indexOf(id);
    if (index < 1) return null;
    const previous = this.blocks[index - 1];
    const block = this.blocks[index];
    if (BlockSplitter.isBlank(block.text)) {
      this._dropBlank(index);
      return { id: previous.id, caret: previous.text.length };
    }
    const kept = previous.separator.slice(0, -1);
    const caret = previous.text.length + kept.length;
    previous.text += kept + block.text;
    previous.separator = block.separator;
    this.blocks.splice(index, 1);
    return { id: previous.id, caret };
  }

  appendEmpty() {
    const last = this.blocks[this.blocks.length - 1];
    if (BlockSplitter.isBlank(last.text)) return last.id;
    const added = this._block({ kind: 'paragraph', text: '', separator: last.separator });
    if (!BlockSplitter.hasBlankBreak([last])) last.separator = '\n\n';
    this.blocks.push(added);
    return added.id;
  }

  _dropBlank(index) {
    if (index > 0) this.blocks[index - 1].separator = this.blocks[index].separator;
    this.blocks.splice(index, 1);
  }

  _moveLeadingBlankLines(part, previous) {
    const blank = part.text.match(LEADING_BLANK_LINES);
    if (!blank) return;
    previous.separator += blank[0];
    part.text = part.text.slice(blank[0].length);
  }

  _replace(index, parts) {
    const replaced = this.blocks[index];
    const placed = parts.map((part, position) => (position === 0 ? Object.assign(replaced, part) : this._block(part)));
    this.blocks.splice(index, 1, ...placed);
    return placed;
  }

  _block(part) {
    return { id: this._nextId++, kind: part.kind, text: part.text, separator: part.separator };
  }

  static _landing(parts, caret) {
    let start = 0;
    for (let index = 0; index < parts.length; index += 1) {
      const part = parts[index];
      const textEnd = start + part.text.length;
      if (caret <= textEnd) return { part: index, caret: caret - start };
      const separatorEnd = textEnd + part.separator.length;
      if (caret < separatorEnd || index === parts.length - 1) {
        const cut = Math.min(caret, separatorEnd) - textEnd;
        parts.splice(index + 1, 0, { kind: 'paragraph', text: '', separator: part.separator.slice(cut) });
        part.separator = part.separator.slice(0, cut);
        return { part: index + 1, caret: 0 };
      }
      start = separatorEnd;
    }
    return { part: parts.length - 1, caret: 0 };
  }
}
