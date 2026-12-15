const MentionLocator = require('./MentionLocator');
const PassageCut = require('./PassageCut');

const NEAR_BEFORE = 2500;
const NEAR_AFTER = 800;
const MAX_ENTITIES = 5;
const EARLIER_PASSAGES = 2;
const PASSAGE_RADIUS = 300;
const MAX_CONTEXT_CHARACTERS = 4000;

class ContextAssembler {
  static MAX_ENTITIES = MAX_ENTITIES;

  static contexts(snapshot, live) {
    const text = `${live.before || ''}${live.selected || ''}${live.after || ''}`;
    const cursor = String(live.before || '').length;
    const contexts = [];
    if (snapshot.digest) contexts.push({ label: 'What the whole document is about so far', text: ContextAssembler._clip(snapshot.digest) });
    const chapter = ContextAssembler._chapter(snapshot.sections, cursor);
    if (chapter) contexts.push(chapter);
    for (const entity of ContextAssembler.nearby(text, cursor, snapshot)) contexts.push(ContextAssembler._entity(text, cursor, entity, snapshot.sections));
    return contexts;
  }

  static nearby(text, cursor, snapshot) {
    const range = { start: Math.max(0, cursor - NEAR_BEFORE), end: Math.min(text.length, cursor + NEAR_AFTER) };
    return snapshot.entities
      .map((entity) => ({ entity, hits: MentionLocator.locate(text, entity, snapshot.sections, range) }))
      .filter((entry) => entry.hits.length)
      .map((entry) => ({ entity: entry.entity, distance: Math.min(...entry.hits.map((hit) => Math.abs(cursor - hit.start))) }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, MAX_ENTITIES)
      .map((entry) => entry.entity);
  }

  static _chapter(sections, cursor) {
    const here = sections.filter((section) => section.start <= cursor).pop();
    if (!here) return null;
    const chapter = sections.filter((section) => section.position <= here.position && (here.title ? section.title === here.title : here.position - section.position < 4));
    const lines = chapter.map((section) => section.reading.summary).filter(Boolean);
    if (!lines.length) return null;
    const label = here.title ? `How "${here.title}" has gone so far` : 'What the text just before the cursor covered';
    return { label, text: ContextAssembler._clip(lines.join('\n'), true) };
  }

  static _entity(text, cursor, entity, sections) {
    const parts = [];
    if (entity.aliases.length) parts.push(`Also called: ${entity.aliases.join(', ')}.`);
    if (entity.biography) parts.push(entity.biography);
    const earlier = MentionLocator.locate(text, entity, sections).filter((hit) => hit.end < cursor - NEAR_BEFORE);
    const passages = PassageCut.spread(earlier, EARLIER_PASSAGES).map((hit) => PassageCut.around(text, hit.start, hit.end, PASSAGE_RADIUS).text);
    if (passages.length) parts.push(`Earlier in the text:\n${passages.map((passage) => `"${passage}"`).join('\n')}`);
    return { label: `${entity.name}${entity.kind ? ` (${entity.kind})` : ''}`, text: ContextAssembler._clip(parts.join('\n\n')) };
  }

  static _clip(text, fromEnd = false) {
    if (text.length <= MAX_CONTEXT_CHARACTERS) return text;
    return fromEnd ? `...${text.slice(-(MAX_CONTEXT_CHARACTERS - 3))}` : `${text.slice(0, MAX_CONTEXT_CHARACTERS - 3)}...`;
  }
}

module.exports = ContextAssembler;
