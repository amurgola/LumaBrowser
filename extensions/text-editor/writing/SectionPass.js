const DocumentKinds = require('./DocumentKinds');

const MAX_ENTITIES = 30;
const MAX_FACTS = 8;
const MAX_ALIASES = 6;
const MAX_REFERENCES = 8;
const MAX_KNOWN_CHARACTERS = 3000;
const MAX_FIELD_CHARACTERS = 300;
const MAX_SUMMARY_CHARACTERS = 1200;

const SCHEMA = {
  name: 'section_reading',
  schema: {
    type: 'object',
    properties: {
      kind: { type: 'string', enum: DocumentKinds.IDS },
      summary: { type: 'string' },
      entities: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            kind: { type: 'string' },
            aliases: { type: 'array', items: { type: 'string' } },
            facts: { type: 'array', items: { type: 'string' } },
            references: { type: 'array', items: { type: 'string' } },
          },
          required: ['name', 'kind', 'aliases', 'facts', 'references'],
          additionalProperties: false,
        },
      },
    },
    required: ['kind', 'summary', 'entities'],
    additionalProperties: false,
  },
};

class SectionPass {
  static SCHEMA = SCHEMA;
  static TEMPERATURE = 0.2;

  static messages(kind, section, known, previousSummary) {
    const system = [
      'You read one section of a longer document for a writing assistant that keeps track of the whole document.',
      `Answer as JSON: "kind" is what the whole document looks like (${DocumentKinds.IDS.join(', ')}); "summary" is two to five`,
      `sentences on ${kind.summary} in this section; "entities" lists ${kind.entities} that this section names or clearly`,
      `refers to (kinds: ${kind.entityKinds.join(', ')}).`,
      'For each entity: "name" is its fullest proper name (use the known name when it is one already known); "aliases"',
      'are other names, nicknames and titles used for it; "facts" are short statements this section gives about it,',
      'only what the text says; "references" are phrases copied exactly from this section that refer to it without its',
      'name (such as "the old smith" or "her brother"), never bare pronouns.',
      'Leave out entities that are only passing words. Write in the language of the document.',
    ].join(' ');
    const parts = [];
    if (known.length) parts.push(`Known so far:\n${SectionPass._known(known)}`);
    if (previousSummary) parts.push(`The section before, in short:\n${previousSummary}`);
    parts.push(`Section${section.title ? ` (in "${section.title}")` : ''}:\n\n${section.text}`);
    return [{ role: 'system', content: system }, { role: 'user', content: parts.join('\n\n') }];
  }

  static reading(reply, text) {
    const source = reply && typeof reply === 'object' ? reply : {};
    const lowered = String(text || '').toLowerCase();
    const entities = (Array.isArray(source.entities) ? source.entities : [])
      .map((entity) => SectionPass._entity(entity, lowered))
      .filter(Boolean)
      .slice(0, MAX_ENTITIES);
    return {
      kind: DocumentKinds.isKnown(source.kind) ? source.kind : '',
      summary: SectionPass._clip(source.summary, MAX_SUMMARY_CHARACTERS),
      entities,
    };
  }

  static _entity(entity, lowered) {
    if (!entity || typeof entity !== 'object') return null;
    const name = SectionPass._clip(entity.name, MAX_FIELD_CHARACTERS);
    if (!name) return null;
    const references = SectionPass._list(entity.references, MAX_REFERENCES * 2)
      .filter((phrase) => phrase.length > 3 && lowered.includes(phrase.toLowerCase()))
      .slice(0, MAX_REFERENCES);
    return {
      name,
      kind: SectionPass._clip(entity.kind, 40).toLowerCase(),
      aliases: SectionPass._list(entity.aliases, MAX_ALIASES).filter((alias) => alias.toLowerCase() !== name.toLowerCase()),
      facts: SectionPass._list(entity.facts, MAX_FACTS),
      references,
    };
  }

  static _known(known) {
    let text = '';
    for (const entity of known) {
      const line = `- ${entity.name} (${entity.kind || 'entity'}${entity.aliases.length ? `; also ${entity.aliases.join(', ')}` : ''})\n`;
      if (text.length + line.length > MAX_KNOWN_CHARACTERS) break;
      text += line;
    }
    return text.trimEnd();
  }

  static _list(value, max) {
    if (!Array.isArray(value)) return [];
    const seen = new Set();
    const out = [];
    for (const entry of value) {
      const text = SectionPass._clip(entry, MAX_FIELD_CHARACTERS);
      if (!text || seen.has(text.toLowerCase())) continue;
      seen.add(text.toLowerCase());
      out.push(text);
    }
    return out.slice(0, max);
  }

  static _clip(value, max) {
    return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').slice(0, max) : '';
  }
}

module.exports = SectionPass;
