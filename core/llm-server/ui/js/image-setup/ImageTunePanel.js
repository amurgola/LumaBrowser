import HtmlEscaper from '../format/HtmlEscaper.js';
import TuneDialog from '../chat/composer/TuneDialog.js';

export default class ImageTunePanel extends TuneDialog {
  static SAMPLING_FIELDS = [
    { id: 'steps', label: 'Steps', kind: 'number', min: 1, max: 150, step: 1,
      hint: 'Sampling steps per image. Your value wins over what a chat, a mode or a paired computer asks for.' },
    { id: 'cfgScale', label: 'Guidance', kind: 'number', min: 0, max: 30, step: 0.1,
      hint: 'How closely the image follows the prompt (cfg). At 1 the negative prompt has no effect.' },
    { id: 'sampler', label: 'Sampler', kind: 'select', options: [] },
    { id: 'scheduler', label: 'Scheduler', kind: 'select', options: [] },
    { id: 'flowShift', label: 'Flow shift', kind: 'number', min: 0.1, max: 30, step: 0.1, kinds: ['video'],
      hint: 'Shifts the noise schedule of a flow video model; higher keeps more motion.' },
  ];

  static DEFAULT_FIELDS = [
    { id: 'width', label: 'Width', kind: 'number', min: 64, max: 4096, step: 8, suffix: 'px' },
    { id: 'height', label: 'Height', kind: 'number', min: 64, max: 4096, step: 8, suffix: 'px' },
    { id: 'promptPrefix', label: 'Prompt prefix', kind: 'text', hint: 'Quality tags put in front of every prompt that lacks them.' },
    { id: 'negativePrompt', label: 'Negative prompt', kind: 'text', hint: 'What to keep out of the picture, when a request names none.' },
  ];

  static SWITCH = [{ id: 'on', label: 'On' }, { id: 'off', label: 'Off' }];

  static LAUNCH_FIELDS = [
    { id: 'vaeTiling', label: 'VAE tiling', kind: 'select', options: ImageTunePanel.SWITCH,
      hint: 'Decode the picture in tiles: less graphics memory, faint seams possible. Auto tiles edit and video models off a roomy card.' },
    { id: 'sageAttention', label: 'SageAttention', kind: 'select', options: ImageTunePanel.SWITCH,
      hint: 'A faster attention kernel on CUDA cards from the RTX 30 series on. Auto uses it where it measured a win.' },
  ];

  constructor({ imageApi, root, onSaved = () => {} }) {
    super();
    this._api = imageApi;
    this._root = root;
    this._onSaved = onSaved;
  }

  static available(imageApi) {
    return !!(imageApi && typeof imageApi.getModelTune === 'function' && typeof imageApi.setModelTune === 'function');
  }

  async open(modelId, { highlight = null } = {}) {
    const r = await this._api.getModelTune(modelId);
    if (!(r && r.success && r.view)) return false;
    this._view = r.view;
    this._show(this._root, this._cardHtml());
    if (highlight) this._outline(highlight);
    return true;
  }

  _samplingFields() {
    const options = this._view.options || {};
    const choices = (ids) => (ids || []).map((id) => ({ id, label: id }));
    return ImageTunePanel.SAMPLING_FIELDS
      .filter((f) => !f.kinds || f.kinds.includes(this._view.kind))
      .map((f) => (f.id === 'sampler' ? { ...f, options: choices(options.samplers) }
        : f.id === 'scheduler' ? { ...f, options: choices(options.schedulers) }
          : f.id === 'steps' && this._view.fixedSchedule ? { ...f, hint: ImageTunePanel._fixedScheduleHint(this._view) } : f));
  }

  _allFields() {
    return [...this._samplingFields(), ...ImageTunePanel.DEFAULT_FIELDS, ...this._launchFields()];
  }

  _launchFields() {
    const unavailable = this._view.unavailable || [];
    return ImageTunePanel.LAUNCH_FIELDS.filter((f) => !unavailable.includes(f.id));
  }

  static _fixedScheduleHint(view) {
    const steps = view.defaults && view.defaults.steps;
    return 'This model runs its own fixed schedule' + (steps ? ' of ' + steps + ' steps' : '')
      + '; another step count samples on the runtime\'s schedule instead. Your value wins over what a chat asks for.';
  }

  _cardHtml() {
    const esc = HtmlEscaper.escape;
    const rows = (fields) => '<div class="cm-tune-rows">' + fields.map((f) => this._rowHtml(f, this._view.overrides[f.id])).join('') + '</div>';
    return '<div class="cm-modal-title">Tune <span class="cm-tune-model">' + esc(this._view.label) + '</span></div>'
      + '<p class="cm-tune-intro">Applies wherever this model draws. Fields left on Inherit follow the model\'s own recipe.</p>'
      + rows(this._samplingFields())
      + '<div class="cm-tune-section">Defaults <span>a request\'s own value wins</span></div>'
      + rows(ImageTunePanel.DEFAULT_FIELDS)
      + '<div class="cm-tune-section">When this model loads <span>applies on its next load</span></div>'
      + rows(this._launchFields())
      + '<div class="cm-modal-actions"><button class="cm-modal-btn" data-act="cancel">Cancel</button>'
      + '<button class="cm-modal-btn primary" data-act="save">Save</button></div>';
  }

  _inheritText(field) {
    return 'Inherit (' + ImageTunePanel.valueText(field, this._view.defaults[field.id]) + ')';
  }

  static valueText(field, value) {
    if (ImageTunePanel.LAUNCH_FIELDS.some((f) => f.id === field.id)) return 'Auto';
    if (value === null || value === undefined || value === '') {
      return field.id === 'scheduler' ? 'runtime default' : 'none';
    }
    return String(value);
  }

  async _save() {
    const r = await this._api.setModelTune(this._view.modelId, this._formOverrides(this._allFields()));
    if (!(r && r.success)) { this._showError(r && r.error); return; }
    this._close();
    await this._onSaved(r.view);
  }
}
