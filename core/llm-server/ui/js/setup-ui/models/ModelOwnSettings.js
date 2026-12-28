import ModelSettingsDetect from '../../chat/composer/ModelSettingsDetect.js';
import ModelRowParts from '../../models/ModelRowParts.js';
import TunedVersions from './TunedVersions.js';

export default class ModelOwnSettings {
  static ACT = 'detect-settings';

  static TITLE = 'Nothing was filled in from this model\'s card when it was downloaded. '
    + 'Read the card on Hugging Face again for the settings it recommends.';

  constructor(ctx) {
    this._ctx = ctx;
    this._said = new Map();
  }

  blocks(key) {
    const said = this._said.get(key);
    return said ? [{ key: 'detect', kind: 'fit', parts: [ModelRowParts.text('text', said.text)] }] : [];
  }

  forget() {
    for (const [key, said] of this._said) if (!said.reading) this._said.delete(key);
  }

  static actions(m, key) {
    if (!(m && m.tuneRef && m.hubRepo) || (m.ownSettings && m.ownSettings.settingsSource)) return [];
    return [ModelRowParts.action('detect', ModelOwnSettings.ACT, ModelSettingsDetect.LABEL, {
      target: key, tuneRef: m.tuneRef, repo: m.hubRepo, title: ModelOwnSettings.TITLE,
    })];
  }

  static lines(m) {
    const own = (m && m.ownSettings) || {};
    const values = TunedVersions.params(own).map((param) => `${param.label} ${param.value}`);
    if (!values.length) return [];
    const parts = [
      ModelRowParts.text('label', 'Own settings: '),
      ModelRowParts.text('values', values.join(' · '), 'model-own-values'),
      ModelRowParts.text('source', own.settingsSource ? `. Some were filled in from ${own.settingsSource}.` : '.'),
    ];
    return [ModelRowParts.line('own-settings', 'model-note model-own-settings', parts)];
  }

  async run(entry) {
    const api = this._ctx.api;
    const key = entry && entry.target;
    if (key == null || (this._said.get(key) || {}).reading || !ModelSettingsDetect.available(api)) return;
    this._say(key, `Reading the model card of ${entry.repo}…`, true);
    const reply = await ModelSettingsDetect.ask(api, entry.tuneRef);
    if (ModelSettingsDetect.filled(reply)) await this._ctx.cards.models.render();
    this._say(key, ModelSettingsDetect.outcome(reply));
  }

  _say(key, text, reading = false) {
    this._said.set(key, { text, reading });
    this._ctx.cards.models.redrawRows();
  }
}
