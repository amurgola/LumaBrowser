import VoiceRadioRow from './VoiceRadioRow.js';
import VoiceDownloadProgress from './VoiceDownloadProgress.js';
import VoicePanelWrite from './VoicePanelWrite.js';

export default class VoiceQualityChoice {
  static GROUP = 'cm-voice-quality-sel';
  static TIER_ORDER = { light: 0, low: 1, fast: 2, medium: 3, high: 4 };

  constructor(api) {
    this._api = api;
    this._switching = false;
    this._view = null;
    this._voices = new Map();
    this._installed = new Set();
  }

  async render(view) {
    this._view = view;
    if (this._api.voice.remote === true) return;
    let ttsView;
    try { ttsView = await this._api.voice.tts.getView(); } catch (_) { return; }
    if (!ttsView || !ttsView.success || !view.isMounted) return;
    const all = ttsView.modelCatalog || [];
    const tiers = VoiceQualityChoice.tiers(all);
    const external = all.filter((m) => m.external);
    if (!tiers.length && !external.length) return;
    this._installed = new Set([...(ttsView.models || []).map((m) => m.id), ...external.map((voice) => voice.id)]);
    const rows = [VoiceRadioRow.heading('sec', 'Voice quality')];
    for (const tier of tiers) rows.push(this._row(tier, VoiceQualityChoice._capitalized(tier.quality), ttsView));
    rows.push(...this._engineRows(external, ttsView));
    VoicePanelWrite.to(view, { voiceRows: rows });
  }

  static tiers(catalog) {
    const order = VoiceQualityChoice.TIER_ORDER;
    return catalog.filter((m) => m.quality && !m.external).sort((a, b) => (order[a.quality] ?? 9) - (order[b.quality] ?? 9));
  }

  async pick(row) {
    const known = this._voices.get(row.key);
    if (this._switching || !known) return;
    this._switching = true;
    VoiceRadioRow.choose(this._view.state.voiceRows, row);
    const { voice, caption } = known;
    try {
      if (!this._installed.has(voice.id) && !(await this._download(voice, caption, row))) return;
      await this._api.voice.tts.setDefaults({ modelId: voice.id });
      this._api.voice.tts.prewarm().catch(() => {});
      this._note('Voice set to ' + voice.name + '.');
    } finally {
      this._switching = false;
    }
  }

  _engineRows(external, ttsView) {
    const byEngine = new Map();
    for (const voice of external) {
      if (!byEngine.has(voice.engineId)) byEngine.set(voice.engineId, { name: voice.engineName || voice.engineId, voices: [] });
      byEngine.get(voice.engineId).voices.push(voice);
    }
    const rows = [];
    for (const [engineId, group] of byEngine) {
      rows.push(VoiceRadioRow.heading(`sec:${engineId}`, group.name + ' voices'));
      for (const voice of group.voices) rows.push(this._row(voice, voice.quality === 'clone' ? 'Cloned' : (voice.quality || 'Voice'), ttsView));
    }
    return rows;
  }

  _row(voice, caption, ttsView) {
    this._voices.set(voice.id, { voice, caption });
    return VoiceRadioRow.row({
      key: voice.id,
      group: VoiceQualityChoice.GROUP,
      text: caption + ': ' + voice.name + (this._installed.has(voice.id) ? '' : VoiceRadioRow.downloadSuffix(voice.sizeBytes)),
      checked: ttsView.defaultModelId === voice.id,
      title: VoiceRadioRow.tooltip(voice),
    });
  }

  async _download(voice, caption, row) {
    this._note('Downloading ' + voice.name + '…');
    const unsubscribe = VoiceDownloadProgress.listen(this._api, (text) => this._note(text), {
      accept: (evt) => evt.scope === 'tts-model',
      label: () => voice.name,
    });
    try {
      const r = await this._api.voice.tts.downloadModel(voice.id);
      if (!r || r.success === false) { this._note('Download failed: ' + ((r && r.error) || 'unknown error')); return false; }
      this._installed.add(voice.id);
      row.text = caption + ': ' + voice.name;
      return true;
    } finally {
      if (unsubscribe) unsubscribe();
    }
  }

  static _capitalized(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
  }

  _note(text) {
    VoicePanelWrite.to(this._view, { note: text });
  }
}
