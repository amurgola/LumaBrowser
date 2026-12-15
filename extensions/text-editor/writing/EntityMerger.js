const crypto = require('crypto');

class EntityMerger {
  static merge(sections) {
    const entities = [];
    const byKey = new Map();
    for (const section of sections) {
      for (const found of (section.reading && section.reading.entities) || []) {
        let entity = EntityMerger._find(byKey, entities, found);
        if (!entity) {
          entity = { name: found.name, kind: found.kind, aliases: [], facts: [], sections: [], references: [] };
          entities.push(entity);
        }
        EntityMerger._absorb(entity, found, section.position);
        for (const key of [entity.name, ...entity.aliases]) byKey.set(EntityMerger.key(key), entity);
      }
    }
    return EntityMerger._identified(entities);
  }

  static key(name) {
    return String(name || '').trim().toLowerCase().replace(/\s+/g, ' ');
  }

  static _find(byKey, entities, found) {
    for (const name of [found.name, ...found.aliases]) {
      const match = byKey.get(EntityMerger.key(name));
      if (match) return match;
    }
    const key = EntityMerger.key(found.name);
    if (key.includes(' ')) return null;
    const firstNames = entities.filter((entity) => EntityMerger.key(entity.name).split(' ')[0] === key);
    return firstNames.length === 1 ? firstNames[0] : null;
  }

  static _absorb(entity, found, position) {
    if (!entity.kind && found.kind) entity.kind = found.kind;
    const known = new Set([entity.name, ...entity.aliases].map(EntityMerger.key));
    for (const alias of [found.name, ...found.aliases]) {
      if (!known.has(EntityMerger.key(alias))) { entity.aliases.push(alias); known.add(EntityMerger.key(alias)); }
    }
    for (const text of found.facts) entity.facts.push({ position, text });
    for (const phrase of found.references) entity.references.push({ position, phrase });
    if (!entity.sections.includes(position)) entity.sections.push(position);
  }

  static _identified(entities) {
    const used = new Set();
    return entities.map((entity) => {
      const base = EntityMerger.key(entity.name).replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'entity';
      let id = base;
      for (let count = 2; used.has(id); count += 1) id = `${base}-${count}`;
      used.add(id);
      const factsSignature = crypto.createHash('sha1').update(JSON.stringify(entity.facts.map((fact) => fact.text))).digest('hex').slice(0, 20);
      return { id, ...entity, factsSignature };
    });
  }
}

module.exports = EntityMerger;
