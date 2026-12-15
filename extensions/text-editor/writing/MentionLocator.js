class MentionLocator {
  static locate(text, entity, sections = [], range = null) {
    const source = String(text || '');
    const from = range ? Math.max(0, range.start) : 0;
    const to = range ? Math.min(source.length, range.end) : source.length;
    const found = [];
    for (const name of [entity.name, ...(entity.aliases || [])]) {
      for (const at of MentionLocator._words(source, name, from, to)) found.push({ start: at, end: at + name.length, via: name === entity.name ? 'name' : 'alias' });
    }
    const byPosition = new Map(sections.map((section) => [section.position, section]));
    for (const reference of entity.references || []) {
      const section = byPosition.get(reference.position);
      if (!section) continue;
      const start = Math.max(from, section.start);
      const end = Math.min(to, section.end);
      for (const at of MentionLocator._phrases(source, reference.phrase, start, end)) found.push({ start: at, end: at + reference.phrase.length, via: 'reference' });
    }
    return MentionLocator._distinct(found);
  }

  static _words(source, name, from, to) {
    const trimmed = String(name || '').trim();
    if (trimmed.length < 2) return [];
    const flags = /^\p{Lu}/u.test(trimmed) ? 'gu' : 'giu';
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${MentionLocator._escape(trimmed)}(?![\\p{L}\\p{N}])`, flags);
    const slice = source.slice(from, to);
    return [...slice.matchAll(pattern)].map((match) => from + match.index);
  }

  static _phrases(source, phrase, from, to) {
    const needle = String(phrase || '').toLowerCase();
    if (!needle) return [];
    const haystack = source.slice(from, to).toLowerCase();
    const found = [];
    for (let at = haystack.indexOf(needle); at !== -1; at = haystack.indexOf(needle, at + needle.length)) found.push(from + at);
    return found;
  }

  static _distinct(found) {
    const sorted = found.sort((a, b) => a.start - b.start || b.end - a.end);
    const kept = [];
    for (const hit of sorted) {
      const last = kept[kept.length - 1];
      if (last && hit.start < last.end) continue;
      kept.push(hit);
    }
    return kept;
  }

  static _escape(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
  }
}

module.exports = MentionLocator;
