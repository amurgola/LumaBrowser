const MAX_FACTS_CHARACTERS = 8000;
const MAX_BIOGRAPHY_CHARACTERS = 1500;
const EARLY_SHARE = 0.3;

class BiographyPass {
  static TEMPERATURE = 0.2;

  static messages(kind, entity) {
    const system = [
      'You keep the biographies of a writing assistant that tracks a long document.',
      `Write the biography of one entity in 60 to 150 words of plain prose: ${kind.biography}.`,
      'Use only the facts given, in their order (later facts can change earlier ones; the latest wins), and keep names,',
      'numbers and dates exactly. No headings, no lists, no notes about the task.',
    ].join(' ');
    const header = `${entity.name} (${entity.kind || 'entity'}${entity.aliases.length ? `; also called ${entity.aliases.join(', ')}` : ''})`;
    return [{ role: 'system', content: system }, { role: 'user', content: `${header}\n\nFacts, in the order the text gives them:\n${BiographyPass._facts(entity.facts)}` }];
  }

  static biography(reply) {
    return String(reply || '').trim().slice(0, MAX_BIOGRAPHY_CHARACTERS);
  }

  static _facts(facts) {
    const lines = facts.map((fact) => `- ${fact.text}`);
    if (lines.join('\n').length <= MAX_FACTS_CHARACTERS) return lines.join('\n');
    const head = BiographyPass._fitting(lines, MAX_FACTS_CHARACTERS * EARLY_SHARE);
    const tail = BiographyPass._fitting(lines.slice(head.length).reverse(), MAX_FACTS_CHARACTERS * (1 - EARLY_SHARE)).reverse();
    return [...head, '- ...', ...tail].join('\n');
  }

  static _fitting(lines, budget) {
    const kept = [];
    let length = 0;
    for (const line of lines) {
      if (length + line.length + 1 > budget) break;
      kept.push(line);
      length += line.length + 1;
    }
    return kept;
  }
}

module.exports = BiographyPass;
