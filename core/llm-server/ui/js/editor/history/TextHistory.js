import TextDiff from './TextDiff.js';
import RangeMap from './RangeMap.js';

const FORMAT = 1;
const TYPING = 'typing';
const BURST_PAUSE_MS = 4000;
const NEAR_CHARACTERS = 1;
const OWN_ENTRY_INPUTS = ['historyUndo', 'historyRedo', 'insertFromPaste', 'insertFromDrop'];
const MAX_ENTRIES = 300;
const MAX_STORED_CHARACTERS = 400000;
const MAX_AREA_VERSIONS = 5;

export default class TextHistory {
  static restore(stored, text, now = () => Date.now()) {
    const fits = stored && stored.format === FORMAT && stored.text === text && Array.isArray(stored.entries);
    return new TextHistory(text, fits ? stored.entries : [], now);
  }

  constructor(text, entries = [], now = () => Date.now()) {
    this._text = text;
    this._entries = entries.map((entry) => ({ ...entry }));
    this._now = now;
    this._burst = null;
    this._nextId = this._entries.reduce((highest, entry) => Math.max(highest, entry.id), 0) + 1;
  }

  get text() {
    return this._text;
  }

  entries() {
    return this._entries;
  }

  observe(newText, change = {}) {
    if (newText === this._text) return false;
    const source = change.source || TYPING;
    const at = this._now();
    if (source === TYPING && this._continuesBurst(newText, change.inputType, at)) this._growBurst(newText, at);
    else this._add(newText, { source, label: change.label || '', inputType: change.inputType || '' }, at);
    this._text = newText;
    this._trim();
    return true;
  }

  textBefore(index) {
    let text = this._text;
    for (let position = this._entries.length - 1; position >= index; position -= 1) {
      text = RangeMap.undo(this._entries[position].hunks, text);
    }
    return text;
  }

  areaVersions(start, end) {
    const versions = [];
    let text = this._text;
    let range = [start, end];
    let wording = text.slice(start, end);
    for (let index = this._entries.length - 1; index >= 0 && versions.length < MAX_AREA_VERSIONS; index -= 1) {
      const entry = this._entries[index];
      range = RangeMap.back(entry.hunks, range[0], range[1]);
      text = RangeMap.undo(entry.hunks, text);
      const earlier = text.slice(range[0], range[1]);
      if (earlier === wording) continue;
      wording = earlier;
      if (!earlier.trim()) continue;
      const [currentStart, currentEnd] = this._toNow(index, range);
      versions.push({ entry, text: earlier, start: Math.min(start, currentStart), end: Math.max(end, currentEnd) });
    }
    return versions.filter((version) => this._text.slice(version.start, version.end) !== version.text);
  }

  toJSON() {
    return { format: FORMAT, text: this._text, entries: this._entries };
  }

  _continuesBurst(newText, inputType, at) {
    const last = this._entries[this._entries.length - 1];
    if (!this._burst || !last || last.id !== this._burst.id) return false;
    if (OWN_ENTRY_INPUTS.includes(inputType) || at - this._burst.lastAt > BURST_PAUSE_MS) return false;
    const edit = TextDiff.hunks(this._text, newText);
    const touched = TextDiff.hunks(this._burst.startText, this._text);
    if (!edit.length || !touched.length) return false;
    const editStart = edit[0].before;
    const editEnd = edit[edit.length - 1].before + edit[edit.length - 1].removed.length;
    const burstStart = touched[0].after;
    const burstEnd = touched[touched.length - 1].after + touched[touched.length - 1].inserted.length;
    return editStart <= burstEnd + NEAR_CHARACTERS && editEnd >= burstStart - NEAR_CHARACTERS;
  }

  _growBurst(newText, at) {
    const entry = this._entries[this._entries.length - 1];
    entry.hunks = TextDiff.hunks(this._burst.startText, newText);
    entry.at = at;
    this._burst.lastAt = at;
    if (!entry.hunks.length) { this._entries.pop(); this._burst = null; }
  }

  _add(newText, details, at) {
    const entry = { id: this._nextId, ...details, at, hunks: TextDiff.hunks(this._text, newText) };
    this._nextId += 1;
    this._entries.push(entry);
    const burstStarts = details.source === TYPING && !OWN_ENTRY_INPUTS.includes(details.inputType);
    this._burst = burstStarts ? { id: entry.id, startText: this._text, lastAt: at } : null;
  }

  _toNow(index, range) {
    let carried = range;
    for (let position = index; position < this._entries.length; position += 1) {
      carried = RangeMap.forward(this._entries[position].hunks, carried[0], carried[1]);
    }
    return carried;
  }

  _trim() {
    let stored = this._entries.reduce((sum, entry) => sum + TextHistory._size(entry), 0);
    while (this._entries.length > 1 && (this._entries.length > MAX_ENTRIES || stored > MAX_STORED_CHARACTERS)) {
      stored -= TextHistory._size(this._entries.shift());
    }
  }

  static _size(entry) {
    return entry.hunks.reduce((sum, hunk) => sum + hunk.removed.length + hunk.inserted.length, 0);
  }
}
