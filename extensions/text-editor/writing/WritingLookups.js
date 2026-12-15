const EntityMerger = require('./EntityMerger');
const MentionLocator = require('./MentionLocator');
const PassageCut = require('./PassageCut');
const QueryTermExtractor = require('../../../core/rag/QueryTermExtractor');
const TermMatcher = require('../../../core/rag/TermMatcher');

const PASSAGES = 4;
const SEARCH_RESULTS = 3;
const NOT_FOUND = 'Nothing in the document matches that.';

class WritingLookups {
  static NAMES = ['entity', 'passages', 'search', 'chapter'];

  constructor(snapshot, text) {
    this._snapshot = snapshot;
    this._text = String(text || '');
  }

  run(name, query) {
    if (name === 'entity') return this.entity(query);
    if (name === 'passages') return this.passages(query);
    if (name === 'search') return this.search(query);
    if (name === 'chapter') return this.chapter(query);
    return `There is no lookup called ${name}.`;
  }

  entity(query) {
    const entity = this._find(query);
    if (!entity) return `${NOT_FOUND} Known: ${this._snapshot.entities.map((known) => known.name).join(', ') || 'none yet'}.`;
    const hits = MentionLocator.locate(this._text, entity, this._snapshot.sections);
    return [
      `${entity.name} (${entity.kind || 'entity'})${entity.aliases.length ? `, also called ${entity.aliases.join(', ')}` : ''}.`,
      entity.biography || 'No biography yet.',
      `Appears ${hits.length} times, in ${entity.sections.length} sections.`,
    ].join('\n');
  }

  passages(query) {
    const entity = this._find(query);
    if (!entity) return this.search(query);
    const hits = MentionLocator.locate(this._text, entity, this._snapshot.sections);
    if (!hits.length) return NOT_FOUND;
    return PassageCut.spread(hits, PASSAGES).map((hit) => this._passage(hit.start, hit.end)).join('\n\n');
  }

  search(query) {
    const matcher = new TermMatcher(QueryTermExtractor.extract(query));
    const ranked = this._snapshot.sections
      .map((section) => ({ section, body: this._text.slice(section.start, section.end) }))
      .map((entry) => ({ ...entry, score: matcher.coverage(entry.body) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, SEARCH_RESULTS);
    if (!ranked.length) return NOT_FOUND;
    return ranked.map((entry) => {
      const first = matcher.spans(entry.body)[0];
      return this._passage(entry.section.start + first.start, entry.section.start + first.end);
    }).join('\n\n');
  }

  chapter(query) {
    const wanted = EntityMerger.key(query);
    const sections = this._snapshot.sections.filter((section) => section.title && EntityMerger.key(section.title).includes(wanted));
    if (!wanted || !sections.length) {
      const titles = [...new Set(this._snapshot.sections.map((section) => section.title).filter(Boolean))];
      return titles.length ? `Chapters: ${titles.join('; ')}.` : 'The document has no chapter headings.';
    }
    return sections.map((section) => section.reading.summary).filter(Boolean).join('\n') || 'That chapter has not been read yet.';
  }

  _find(query) {
    const wanted = EntityMerger.key(query);
    if (!wanted) return null;
    const entities = this._snapshot.entities;
    return entities.find((entity) => [entity.name, ...entity.aliases].some((name) => EntityMerger.key(name) === wanted))
      || entities.find((entity) => [entity.name, ...entity.aliases].some((name) => EntityMerger.key(name).includes(wanted)))
      || null;
  }

  _passage(start, end) {
    const section = this._snapshot.sections.filter((entry) => entry.start <= start).pop();
    const where = section && section.title ? `[${section.title}] ` : '';
    return `${where}"${PassageCut.around(this._text, start, end).text}"`;
  }
}

module.exports = WritingLookups;
