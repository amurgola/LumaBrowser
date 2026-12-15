import CastFaces from './CastFaces.js';
import HtmlEscaper from '../../../core/llm-server/ui/js/format/HtmlEscaper.js';

export default class DialogueText {
  static SPEAKER_TAG = /\*\*\s*([^*:\n]+?)\s*:?\s*\*\*\s*:?\s*/g;

  static paragraphs(content, characters) {
    const cast = characters || [];
    const rows = [];
    for (const paragraph of DialogueText._split(content)) {
      const speaker = DialogueText._leadingSpeaker(paragraph, cast);
      if (speaker) { rows.push(DialogueText._line(speaker.character, speaker.rest)); continue; }
      const inline = DialogueText._inlineSpeaker(paragraph, cast);
      if (inline) {
        if (inline.before) rows.push(DialogueText._narration(inline.before, cast));
        rows.push(DialogueText._line(inline.character, inline.rest));
        continue;
      }
      rows.push(DialogueText._narration(paragraph, cast));
    }
    return rows.map((row, index) => Object.assign({ key: 'p' + index }, row));
  }

  static sanitize(content) {
    return String(content || '')
      .replace(/<<<\s*WORLD\s*>>>[\s\S]*?<<<\s*END\s*>>>/gi, '')
      .replace(/```choices[^\S\n]*\n?[\s\S]*?(?:```|$)/, '')
      .trim();
  }

  static inlineMarkdown(text) {
    let html = HtmlEscaper.escape(text);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    html = html.replace(/_([^_\n]+)_/g, '<em>$1</em>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    return html.replace(/\n/g, '<br>');
  }

  static attributedHtml(rest) {
    const text = String(rest || '');
    const quote = /["“]([^"”]+)["”]/g;
    const action = (fragment) => (fragment ? '<span class="rp-action">' + DialogueText.inlineMarkdown(fragment) + '</span>' : '');
    let html = '';
    let last = 0;
    let match;
    while ((match = quote.exec(text)) !== null) {
      if (match.index > last) html += action(text.slice(last, match.index));
      html += '<span class="rp-speech">' + DialogueText.inlineMarkdown(match[0]) + '</span>';
      last = quote.lastIndex;
    }
    if (last < text.length) html += action(text.slice(last));
    return html;
  }

  static _split(content) {
    return DialogueText.sanitize(content).split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean);
  }

  static _line(character, rest) {
    return Object.assign({ kind: 'line', html: DialogueText.attributedHtml(rest) },
      CastFaces.face(character, CastFaces.emotionOf(rest, character)));
  }

  static _narration(text, cast) {
    return { kind: 'narration', html: DialogueText.inlineMarkdown(DialogueText._unboldNames(text, cast)) };
  }

  static _character(cast, name) {
    const wanted = String(name).trim().toLowerCase();
    return cast.find((character) => character.name && character.name.toLowerCase() === wanted);
  }

  static _leadingSpeaker(paragraph, cast) {
    const match = paragraph.match(/^\*\*\s*([^*:]+?)\s*:?\s*\*\*\s*:?\s*([\s\S]*)$/);
    const character = match && DialogueText._character(cast, match[1]);
    return character ? { character, rest: match[2] } : null;
  }

  static _inlineSpeaker(paragraph, cast) {
    const tag = new RegExp(DialogueText.SPEAKER_TAG.source, 'g');
    let match;
    while ((match = tag.exec(paragraph))) {
      if (match.index === 0) continue;
      const character = DialogueText._character(cast, match[1]);
      if (!character) continue;
      const after = paragraph.slice(match.index + match[0].length);
      if (!/^["“'‘]/.test(after) && !/^[A-Z]/.test(after)) continue;
      return { character, before: paragraph.slice(0, match.index).trim(), rest: after };
    }
    return null;
  }

  static _unboldNames(text, cast) {
    return text.replace(new RegExp(DialogueText.SPEAKER_TAG.source, 'g'), (full, name) => {
      const character = DialogueText._character(cast, name);
      return character ? character.name + ' ' : full;
    });
  }
}
