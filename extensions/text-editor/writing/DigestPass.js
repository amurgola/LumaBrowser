const MAX_INPUT_CHARACTERS = 24000;
const MAX_DIGEST_CHARACTERS = 3000;

class DigestPass {
  static TEMPERATURE = 0.2;
  static MAX_INPUT_CHARACTERS = MAX_INPUT_CHARACTERS;

  static messages(kind, summaries, part = false) {
    const scope = part ? 'one part of a long document' : 'a whole document';
    const system = [
      `You write the broad strokes of ${scope} for a writing assistant, from its section summaries in order.`,
      `In 150 to 350 words of plain prose, cover ${kind.summary}, from the start to where it now stands, so someone who`,
      'has not read it knows what matters. Keep names, numbers and dates exactly. No headings, no lists, no notes.',
    ].join(' ');
    return [{ role: 'system', content: system }, { role: 'user', content: DigestPass.lines(summaries) }];
  }

  static lines(summaries) {
    return summaries.map((entry) => `${entry.title ? `[${entry.title}] ` : ''}${entry.summary}`).join('\n\n');
  }

  static batches(summaries) {
    const batches = [[]];
    let length = 0;
    for (const entry of summaries) {
      const size = DigestPass.lines([entry]).length + 2;
      if (length + size > MAX_INPUT_CHARACTERS && batches[batches.length - 1].length) { batches.push([]); length = 0; }
      batches[batches.length - 1].push(entry);
      length += size;
    }
    return batches;
  }

  static digest(reply) {
    return String(reply || '').trim().slice(0, MAX_DIGEST_CHARACTERS);
  }
}

module.exports = DigestPass;
