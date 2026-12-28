const HfHubClient = require('./HfHubClient');
const ModelCardSampler = require('./ModelCardSampler');

class ModelCardSettings {
  static MAX_REPOS = 4;
  static SOURCE_TEXT = Object.freeze({ card: 'the model card of ', generation_config: 'generation_config.json of ', card_reading: 'the model card of ' });
  static READ_SUFFIX = ', read by your language model';

  static async find(repoId, { client = HfHubClient, signal = null, maxRepos = ModelCardSettings.MAX_REPOS, reader = null } = {}) {
    const queue = [String(repoId || '').trim()].filter(Boolean);
    const seen = new Set();
    const cards = [];
    while (queue.length && seen.size < maxRepos) {
      const id = queue.shift();
      if (seen.has(id) || !HfHubClient.isRepoId(id)) continue;
      seen.add(id);
      const card = await ModelCardSettings._text(client, id, 'README.md', signal);
      const fromCard = card ? ModelCardSampler.fromCard(card) : {};
      if (Object.keys(fromCard).length) return ModelCardSettings._toppedUp(fromCard, { repoId: id, card }, reader);
      const config = await ModelCardSettings._text(client, id, 'generation_config.json', signal);
      const fromConfig = config ? ModelCardSampler.fromGenerationConfig(config) : {};
      if (Object.keys(fromConfig).length) return ModelCardSettings._found(fromConfig, 'generation_config', id);
      if (card) cards.push({ repoId: id, card });
      if (card && ModelCardSampler.isRepackaging(card, id)) {
        const [source] = ModelCardSampler.baseModels(card);
        if (source && !seen.has(source)) queue.push(source);
      }
    }
    return ModelCardSettings._firstRead(cards, reader);
  }

  static async _toppedUp(fromCard, entry, reader) {
    const read = await ModelCardSettings._read(reader, entry);
    if (!Object.keys(read).length) return ModelCardSettings._found(fromCard, 'card', entry.repoId);
    return ModelCardSettings._found({ ...read, ...fromCard }, 'card_reading', entry.repoId);
  }

  static async _firstRead(cards, reader) {
    for (const entry of cards) {
      const read = await ModelCardSettings._read(reader, entry);
      if (Object.keys(read).length) return ModelCardSettings._found(read, 'card_reading', entry.repoId);
    }
    return null;
  }

  static async _read(reader, entry) {
    if (!reader) return {};
    try {
      return (await reader.read(entry)) || {};
    } catch (_) {
      return {};
    }
  }

  static _found(settings, kind, repoId) {
    const text = ModelCardSettings.SOURCE_TEXT[kind] + repoId + (kind === 'card_reading' ? ModelCardSettings.READ_SUFFIX : '');
    return { settings, source: { kind, repoId }, text };
  }

  static async _text(client, repoId, file, signal) {
    try {
      const data = await client.getRepoFile(repoId, file, { signal, responseType: 'text' });
      if (data === null || data === undefined || data === '') return null;
      return typeof data === 'string' ? data : data;
    } catch (_) {
      return null;
    }
  }
}

module.exports = ModelCardSettings;
