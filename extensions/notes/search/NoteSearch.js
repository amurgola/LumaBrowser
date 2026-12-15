const NoteNames = require('../vault/NoteNames');

const SNIPPET_CHARACTERS = 140;
const SCORE = { titleStart: 4, titleWord: 3, titleAnywhere: 2, text: 1 };

class NoteSearch {
  static find(notes, query, { titlesOnly = false, limit = 30 } = {}) {
    const words = String(query == null ? '' : query).trim().toLowerCase();
    const scored = [];
    for (const note of notes) {
      const score = words ? NoteSearch._score(note, words, titlesOnly) : (titlesOnly ? SCORE.titleAnywhere : 0);
      if (score) scored.push({ note, score });
    }
    scored.sort((first, second) => second.score - first.score || first.note.title.localeCompare(second.note.title, undefined, { sensitivity: 'base' }));
    return scored.slice(0, limit).map(({ note, score }) => ({
      path: note.path,
      title: note.title,
      folder: NoteNames.folderOf(note.path),
      snippet: score === SCORE.text ? NoteSearch._snippet(note.text, words) : '',
    }));
  }

  static _score(note, words, titlesOnly) {
    const title = note.title.toLowerCase();
    if (title.startsWith(words)) return SCORE.titleStart;
    if (title.split(/[\s_-]+/).some((word) => word.startsWith(words))) return SCORE.titleWord;
    if (title.includes(words)) return SCORE.titleAnywhere;
    if (!titlesOnly && note.text.toLowerCase().includes(words)) return SCORE.text;
    return 0;
  }

  static _snippet(text, words) {
    const line = text.split('\n').find((candidate) => candidate.toLowerCase().includes(words)) || '';
    const trimmed = line.trim();
    if (trimmed.length <= SNIPPET_CHARACTERS) return trimmed;
    const at = Math.max(0, trimmed.toLowerCase().indexOf(words) - SNIPPET_CHARACTERS / 3);
    const cut = trimmed.slice(at, at + SNIPPET_CHARACTERS);
    return `${at > 0 ? '...' : ''}${cut}${at + SNIPPET_CHARACTERS < trimmed.length ? '...' : ''}`;
  }
}

module.exports = NoteSearch;
