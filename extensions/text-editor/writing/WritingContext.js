const WritingRepository = require('./WritingRepository');
const WritingIndexer = require('./WritingIndexer');
const WritingLookups = require('./WritingLookups');
const ContextAssembler = require('./ContextAssembler');
const EntityMerger = require('./EntityMerger');
const DocumentKinds = require('./DocumentKinds');
const MentionLocator = require('./MentionLocator');
const PassageCut = require('./PassageCut');
const WritingActions = require('./WritingActions');

const MAX_MENTION_ITEMS = 8;
const MENTION_PASSAGES = 3;

class WritingContext {
  constructor({ db, chat, delayMs }) {
    this._repository = new WritingRepository(db);
    this._chat = chat;
    this._delayMs = delayMs;
    this._documents = null;
    this.indexer = null;
  }

  attach(documents) {
    this._documents = documents;
    this.indexer = new WritingIndexer({ chat: this._chat, repository: this._repository, documents, delayMs: this._delayMs });
    return this;
  }

  snapshot(documentId) {
    const sections = this._repository.sections(documentId);
    const stored = new Map(this._repository.entities(documentId).map((entity) => [entity.id, entity]));
    const entities = EntityMerger.merge(sections).map((entity) => {
      const known = stored.get(entity.id);
      return { ...entity, biography: known ? known.biography : '', biographySource: known ? known.biographySource : 'model' };
    });
    const digest = this._repository.digest(documentId);
    return { sections, entities, digest: digest ? digest.summary : '' };
  }

  enrich(context, live) {
    if (!context.documentId) return context;
    const snapshot = this.snapshot(context.documentId);
    const where = live.text !== undefined ? { before: '', selected: live.text, after: '' } : live;
    const added = ContextAssembler.contexts(snapshot, where);
    return { ...context, additionalContexts: [...context.additionalContexts, ...added] };
  }

  selectionActions(context) {
    if (context.contextType === 'code') return [];
    return WritingActions.for(context.documentId ? this._readKind(context.documentId) : null);
  }

  lookups(documentId, text) {
    return new WritingLookups(this.snapshot(documentId), text);
  }

  _readKind(documentId) {
    try {
      const snapshot = this.snapshot(documentId);
      if (!snapshot.digest && !snapshot.entities.length) return null;
      return this._documents.open(documentId).kind;
    } catch (_) {
      return null;
    }
  }

  overview(documentId) {
    const document = this._documents.open(documentId);
    const snapshot = this.snapshot(documentId);
    return {
      status: this.indexer.status(documentId),
      kind: document.kind,
      kindSource: document.kindSource,
      kinds: DocumentKinds.list(),
      digest: snapshot.digest,
      sections: snapshot.sections.length,
      entities: snapshot.entities.map((entity) => ({
        id: entity.id, name: entity.name, kind: entity.kind, aliases: entity.aliases, biography: entity.biography,
        biographySource: entity.biographySource, sections: entity.sections.length,
      })),
    };
  }

  saveBiography(documentId, entityId, biography) {
    const entity = this._repository.entities(documentId).find((entry) => entry.id === entityId);
    if (!entity) throw new Error('That entry is no longer in the document.');
    const written = String(biography || '').trim();
    if (written) this._repository.saveEntity(documentId, { ...entity, biography: written, biographySource: 'writer' });
    else {
      this._repository.saveEntity(documentId, { ...entity, biography: '', biographySource: 'model', factsSignature: '' });
      this.indexer.schedule(documentId);
    }
    return { saved: true };
  }

  mentionItems(documentId, query) {
    const wanted = EntityMerger.key(query);
    return this.snapshot(documentId).entities
      .map((entity) => ({ entity, rank: WritingContext._rank([entity.name, ...entity.aliases], wanted) }))
      .filter((entry) => entry.rank >= 0)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, MAX_MENTION_ITEMS)
      .map(({ entity }) => ({ source: 'document', kind: entity.kind || 'entity', id: entity.id, label: entity.name, hint: WritingContext._hint(entity) }));
  }

  mentionContext(documentId, entityId) {
    const snapshot = this.snapshot(documentId);
    const entity = snapshot.entities.find((entry) => entry.id === entityId);
    if (!entity) return '';
    const text = this._documents.open(documentId).text;
    const hits = MentionLocator.locate(text, entity, snapshot.sections);
    const passages = PassageCut.spread(hits, MENTION_PASSAGES).map((hit) => `"${PassageCut.around(text, hit.start, hit.end).text}"`);
    return [entity.biography, passages.length ? `Where it appears:\n${passages.join('\n')}` : ''].filter(Boolean).join('\n\n');
  }

  static _rank(names, wanted) {
    if (!wanted) return 2;
    const keys = names.map(EntityMerger.key);
    if (keys.some((key) => key.startsWith(wanted))) return 0;
    if (keys.some((key) => key.split(' ').some((word) => word.startsWith(wanted)))) return 1;
    return keys.some((key) => key.includes(wanted)) ? 2 : -1;
  }

  static _hint(entity) {
    const kind = entity.kind ? entity.kind[0].toUpperCase() + entity.kind.slice(1) : 'In this document';
    return entity.aliases.length ? `${kind}, also ${entity.aliases.slice(0, 2).join(', ')}` : kind;
  }
}

module.exports = WritingContext;
