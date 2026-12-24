class ModelDownloadStreams {
  static OPENING = new Set(['start', 'file-start', 'part', 'resume', 'download', 'verify', 'progress']);
  static ENDING = new Set(['done', 'finalize', 'error', 'canceled', 'paused']);

  static KNOWN = {
    'core.llmServer.modelEvent': { group: 'llm', label: 'Language model', key: () => '' },
    'core.llmServer.addonEvent': { group: 'llm-addon', label: 'Add-on model', key: (message) => String(message.id || ''), skips: (message) => message.type === 'runtime' },
    'core.imageServer.modelEvent': { group: 'image', label: 'Image model', key: () => '' },
    'core.musicServer.modelEvent': { group: 'music', label: 'Music model', key: (message) => String(message.modelId || '') },
    'core.voiceServer.event': {
      group: 'voice',
      label: (message) => (String(message.scope || '').startsWith('stt') ? 'Speech recognition model' : 'Voice model'),
      key: (message) => `${message.scope || ''}/${message.id || ''}`,
      skips: (message) => /runtime$/.test(String(message.scope || '')),
    },
    'core.groundingServer.event': { group: 'grounding', label: 'Grounding model', key: (message) => String(message.id || '') },
  };

  static of(channel) {
    return ModelDownloadStreams.KNOWN[channel] || null;
  }

  static label(spec, message) {
    return typeof spec.label === 'function' ? spec.label(message) : spec.label;
  }

  static nameIn(message) {
    const payload = message.payload || {};
    const name = payload.file || payload.repoId || payload.id || message.modelId || message.id || '';
    return typeof name === 'string' ? name : '';
  }
}

module.exports = ModelDownloadStreams;
