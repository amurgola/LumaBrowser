import TextDiff from '../history/TextDiff.js';
import RangeMap from '../history/RangeMap.js';

const FORMAT = 1;
const MARK = '@';
const WORD_CHARACTER = /[\p{L}\p{N}_]/u;

export default class MentionSet {
  static restore(stored, text) {
    const fits = stored && stored.format === FORMAT && Array.isArray(stored.mentions);
    const set = new MentionSet();
    for (const mention of fits ? stored.mentions : []) {
      if (MentionSet._intact(text, mention)) set._mentions.push({ ...mention, context: '' });
    }
    return set;
  }

  static tag(label) {
    return `${MARK}${label}`;
  }

  constructor() {
    this._mentions = [];
  }

  list() {
    return [...this._mentions].sort((a, b) => a.start - b.start);
  }

  add(item, start) {
    const key = `${item.source}:${item.kind}:${item.id}:${start}:${Math.random().toString(36).slice(2, 8)}`;
    const label = String(item.label);
    this._mentions.push({ key, source: item.source, kind: item.kind, id: item.id, label, start, end: start + MentionSet.tag(label).length, context: '' });
    return key;
  }

  setContext(key, text) {
    const mention = this._mentions.find((entry) => entry.key === key);
    if (mention) mention.context = String(text || '');
  }

  follow(oldText, newText) {
    if (!this._mentions.length) return false;
    const hunks = TextDiff.hunks(oldText, newText);
    if (!hunks.length) return false;
    this._mentions = this._mentions
      .map((mention) => { const [start, end] = RangeMap.forward(hunks, mention.start, mention.end); return { ...mention, start, end }; })
      .filter((mention) => MentionSet._intact(newText, mention));
    return true;
  }

  static _intact(text, mention) {
    if (text.slice(mention.start, mention.end) !== MentionSet.tag(mention.label)) return false;
    return !WORD_CHARACTER.test(text[mention.end] || '') && !WORD_CHARACTER.test(text[mention.start - 1] || '');
  }

  contexts() {
    const seen = new Set();
    const entries = [];
    for (const mention of this.list()) {
      const item = `${mention.source}:${mention.kind}:${mention.id}`;
      if (!mention.context || seen.has(item)) continue;
      seen.add(item);
      entries.push({ label: `The writer mentioned ${MentionSet.tag(mention.label)}`, text: mention.context });
    }
    return entries;
  }

  plainText(text, start, end) {
    let result = '';
    let position = start;
    for (const mention of this.list()) {
      if (mention.start < start || mention.start >= end) continue;
      result += text.slice(position, mention.start);
      position = mention.start + MARK.length;
    }
    return result + text.slice(position, end);
  }

  touches(start, end) {
    return this._mentions.some((mention) => mention.start >= start && mention.start < end);
  }

  toJSON() {
    return {
      format: FORMAT,
      mentions: this.list().map(({ key, source, kind, id, label, start, end }) => ({ key, source, kind, id, label, start, end })),
    };
  }
}
