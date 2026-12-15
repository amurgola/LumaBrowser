const crypto = require('crypto');

const MIN_CHARACTERS = 2000;
const MAX_CHARACTERS = 6000;
const CUT_EVERY = 5;
const NUMBER = '(\\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)';
const MARKDOWN_HEADING = /^#{1,6}\s+\S/;
const NAMED_HEADING = new RegExp(`^((chapter|part|book|act)\\s+${NUMBER}\\b([\\s.:].*)?|(prologue|epilogue|interlude)\\b.*)$`, 'i');
const MAX_HEADING_CHARACTERS = 80;

class SectionSplitter {
  static MIN_CHARACTERS = MIN_CHARACTERS;
  static MAX_CHARACTERS = MAX_CHARACTERS;

  static split(text) {
    const source = String(text || '');
    const sections = [];
    let title = '';
    let start = 0;
    let end = 0;
    const close = () => {
      if (source.slice(start, end).trim()) sections.push({ title, start, end });
      start = end;
    };
    for (const unit of SectionSplitter._units(source)) {
      const heading = SectionSplitter._heading(unit.text);
      if (heading) { close(); title = heading; }
      end = unit.end;
      const size = end - start;
      if (size >= MAX_CHARACTERS || (size >= MIN_CHARACTERS && SectionSplitter._picks(unit.text))) close();
    }
    end = source.length;
    close();
    return SectionSplitter._signed(source, sections);
  }

  static isHeading(line) {
    return !!SectionSplitter._heading(line);
  }

  static _units(source) {
    const units = [];
    const lines = /[^\n]*(\n|$)/g;
    for (let match = lines.exec(source); match && match[0]; match = lines.exec(source)) {
      const lineStart = match.index;
      if (match[0].length <= MAX_CHARACTERS) { units.push({ text: match[0], end: lineStart + match[0].length }); continue; }
      const sentences = /[^.!?]*[.!?]+\s*|[^.!?]+$/g;
      for (let part = sentences.exec(match[0]); part && part[0]; part = sentences.exec(match[0])) {
        units.push({ text: part[0], end: lineStart + part.index + part[0].length });
      }
    }
    return units;
  }

  static _heading(line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > MAX_HEADING_CHARACTERS) return '';
    const named = NAMED_HEADING.test(trimmed) && !/[,;]/.test(trimmed) && !/[a-z][.!?]$/.test(trimmed);
    if (!MARKDOWN_HEADING.test(trimmed) && !named) return '';
    return trimmed.replace(/^#+\s*/, '');
  }

  static _picks(line) {
    const words = line.trim();
    if (!words) return false;
    let hash = 2166136261;
    for (let index = 0; index < words.length; index += 1) {
      hash ^= words.charCodeAt(index);
      hash = Math.imul(hash, 16777619) >>> 0;
    }
    return hash % CUT_EVERY === 0;
  }

  static _signed(source, sections) {
    const seen = new Map();
    return sections.map((section, position) => {
      const text = source.slice(section.start, section.end);
      const hash = crypto.createHash('sha1').update(text).digest('hex').slice(0, 20);
      const count = (seen.get(hash) || 0) + 1;
      seen.set(hash, count);
      return { position, title: section.title, start: section.start, end: section.end, text, signature: count > 1 ? `${hash}.${count}` : hash };
    });
  }
}

module.exports = SectionSplitter;
