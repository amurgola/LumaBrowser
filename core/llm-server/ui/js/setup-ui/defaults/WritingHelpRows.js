import WritingHelpSetting from '../../setup/WritingHelpSetting.js';

export default class WritingHelpRows {
  static TOGGLE_ID = 'defaultWritingHelp';
  static MODEL_ID = 'defaultWritingModel';

  constructor(setting = new WritingHelpSetting()) {
    this._setting = setting;
    this._view = null;
  }

  view() {
    return this._view;
  }

  async load() {
    const choice = await this._setting.read();
    this._view = choice ? { ...choice, models: await this._setting.models() } : null;
  }

  rows(rows, help) {
    const view = this._view;
    if (!view) return [];
    const waiting = view.enabled && view.waitsForModel ? 'Starts once a chat model is set up.' : '';
    const out = [rows.toggle({
      id: WritingHelpRows.TOGGLE_ID, label: 'Writing help', checked: view.enabled,
      caption: 'Suggest and rewrite text in the app\'s text boxes', hint: waiting, help: help.writingHelp,
    })];
    if (view.enabled) {
      const options = [{ value: '', label: 'Same as chat' }].concat(view.models.map((model) => ({ value: model.ref, label: model.label || model.ref })));
      out.push(rows.select({ id: WritingHelpRows.MODEL_ID, label: 'Writing model', options, value: view.model, help: help.writingModel }));
    }
    return out;
  }

  owns(row) {
    return row.id === WritingHelpRows.TOGGLE_ID || row.id === WritingHelpRows.MODEL_ID;
  }

  async change(row, onSaved) {
    const changes = row.id === WritingHelpRows.TOGGLE_ID ? { enabled: row.checked === true } : { model: row.value || '' };
    const saved = await this._setting.save(changes);
    if (saved) this._view = { ...saved, models: (this._view && this._view.models) || [] };
    onSaved(!!saved);
  }
}
