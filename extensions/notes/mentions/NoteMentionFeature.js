class NoteMentionFeature {
  static ID = 'notes.mentions';
  static SOURCE = 'notes';
  static MAX_RESULTS = 8;
  static MAX_CHARACTERS = 8000;

  constructor({ notes }) {
    this._notes = notes;
  }

  contract() {
    return {
      id: NoteMentionFeature.ID,
      label: 'Notes',
      mentions: {
        search: (query) => this._search(query),
        context: (item) => this._context(item),
      },
    };
  }

  async _search(query) {
    if (!String(query || '').trim()) return [];
    const found = await this._notes.search(query, { titlesOnly: true, limit: NoteMentionFeature.MAX_RESULTS });
    return found.map((note) => ({
      source: NoteMentionFeature.SOURCE,
      kind: 'note',
      id: note.path,
      label: note.title,
      hint: note.folder ? `Note in ${note.folder}` : 'Note',
    }));
  }

  async _context(item) {
    if (item.source !== NoteMentionFeature.SOURCE) return '';
    const note = await this._notes.read(String(item.id || ''));
    const text = note.text.length > NoteMentionFeature.MAX_CHARACTERS
      ? `${note.text.slice(0, NoteMentionFeature.MAX_CHARACTERS)}\n[The rest of the note is left out.]`
      : note.text;
    return `The note "${note.title}":\n${text}`;
  }
}

module.exports = NoteMentionFeature;
