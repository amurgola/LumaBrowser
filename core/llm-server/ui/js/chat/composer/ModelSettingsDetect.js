import ModelTunePanel from './ModelTunePanel.js';

export default class ModelSettingsDetect {
  static LABEL = 'Detect settings';
  static WORKING = 'Reading card…';
  static TITLE = 'Look for the settings this model\'s card recommends (temperature, top P and so on) and fill them in';
  static FAILED = 'The model card could not be read.';

  constructor(ctx, onChange) {
    this._ctx = ctx;
    this._onChange = onChange;
    this._shown = new Map();
  }

  static available(api) {
    return !!(api && api.modelSettings && api.modelSettings.detect);
  }

  fields(model) {
    const shown = this._shown.get(model.ref) || {};
    const working = !!shown.working;
    return {
      canDetect: ModelSettingsDetect.available(this._ctx.api) && (working || !!model.settingsPending),
      detecting: working,
      detectLabel: working ? ModelSettingsDetect.WORKING : ModelSettingsDetect.LABEL,
      detectTitle: ModelSettingsDetect.TITLE,
      detectNote: shown.note || '',
    };
  }

  async run(model) {
    if ((this._shown.get(model.ref) || {}).working) return;
    this._show(model.ref, { working: true });
    const reply = await ModelSettingsDetect.ask(this._ctx.api, model.ref);
    if (ModelSettingsDetect.filled(reply)) {
      model.settingsPending = false;
      ModelSettingsDetect._announce();
    }
    this._show(model.ref, { note: ModelSettingsDetect.outcome(reply) });
  }

  forget() {
    for (const [ref, shown] of this._shown) if (!shown.working) this._shown.delete(ref);
  }

  static outcome(reply) {
    if (!(reply && reply.success)) return (reply && reply.error) || ModelSettingsDetect.FAILED;
    if (reply.error) return reply.error;
    if (!reply.found) return 'No recommended settings found for ' + reply.repoId + '.';
    if (!ModelSettingsDetect.filled(reply)) return 'Nothing filled in: this model already has its own values for what ' + reply.source + ' recommends.';
    return 'Filled in ' + ModelSettingsDetect._valuesText(reply.applied) + ' from ' + reply.source + '.';
  }

  static async ask(api, ref) {
    try {
      return await api.modelSettings.detect(ref);
    } catch (err) {
      return { success: false, error: (err && err.message) || ModelSettingsDetect.FAILED };
    }
  }

  static filled(reply) {
    return !!(reply && reply.found && reply.applied && Object.keys(reply.applied).length);
  }

  _show(ref, shown) {
    this._shown.set(ref, shown);
    this._onChange();
  }

  static _announce() {
    try { window.dispatchEvent(new Event('luma-models-changed')); } catch (_) {}
  }

  static _valuesText(applied) {
    return ModelTunePanel.REQUEST_FIELDS
      .filter((field) => applied[field.id] !== undefined)
      .map((field) => field.label + ' ' + applied[field.id])
      .join(', ');
  }
}
