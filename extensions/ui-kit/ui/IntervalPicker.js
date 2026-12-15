import FieldTemplates from '../../../core/llm-server/ui/js/forms/FieldTemplates.js';
import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class IntervalPicker {
  static PRESETS = [
    { value: 60000, label: 'Every minute' },
    { value: 300000, label: 'Every 5 minutes' },
    { value: 900000, label: 'Every 15 minutes' },
    { value: 1800000, label: 'Every 30 minutes' },
    { value: 3600000, label: 'Every hour' },
    { value: 21600000, label: 'Every 6 hours' },
    { value: 43200000, label: 'Every 12 hours' },
    { value: 86400000, label: 'Every 24 hours' },
  ];

  static DEFAULT_MS = 3600000;

  static MINUTE_MS = 60000;

  static DEFAULT_CUSTOM_MINUTES = 10;

  static MARKUP = '<div class="luma-interval-slot" style="display: contents" res="pickers" res-use="intervalControl" res-container></div>';

  static mount(host, selectedMs, { id = '' } = {}) {
    const view = new ResonantView({
      markup: IntervalPicker.MARKUP,
      templates: { intervalControl: FieldTemplates.INTERVAL_CONTROL },
      state: { pickers: [IntervalPicker._row(id, selectedMs)] },
      handlers: { fieldCommit: () => {} },
    }).mount(host);
    view.flush();
    return IntervalPicker._handle(view);
  }

  static format(ms) {
    const preset = IntervalPicker.PRESETS.find((p) => p.value === ms);
    if (preset) return preset.label.replace(/^Every /, 'every ');
    if (!ms) return '';
    if (ms < 60000) return `every ${Math.round(ms / 1000)}s`;
    if (ms < 3600000) return `every ${Math.round(ms / 60000)} min`;
    const hours = ms / 3600000;
    return `every ${Number.isInteger(hours) ? hours : hours.toFixed(1)} h`;
  }

  static _row(id, selectedMs) {
    const row = { key: id || 'interval', controlId: id, inputId: id ? `${id}-select` : null, options: IntervalPicker._options() };
    return Object.assign(row, IntervalPicker._selection(selectedMs));
  }

  static _options() {
    return IntervalPicker.PRESETS.map((p) => ({ value: String(p.value), label: p.label })).concat({ value: 'custom', label: 'Custom' });
  }

  static _selection(selectedMs) {
    if (IntervalPicker._isPreset(selectedMs)) return { value: String(selectedMs), minutes: IntervalPicker.DEFAULT_CUSTOM_MINUTES };
    if (!selectedMs) return { value: String(IntervalPicker.DEFAULT_MS), minutes: IntervalPicker.DEFAULT_CUSTOM_MINUTES };
    return { value: 'custom', minutes: Math.max(1, Math.round(selectedMs / IntervalPicker.MINUTE_MS)) };
  }

  static _handle(view) {
    const picker = () => view.state.pickers[0];
    return {
      get: () => IntervalPicker._read(picker()),
      set: (ms) => {
        Object.assign(picker(), IntervalPicker._write(ms));
        view.flush();
      },
    };
  }

  static _isPreset(ms) {
    return IntervalPicker.PRESETS.some((p) => p.value === ms);
  }

  static _read(picker) {
    if (picker.value === 'custom') return Math.max(1, parseInt(picker.minutes, 10) || 1) * IntervalPicker.MINUTE_MS;
    return parseInt(picker.value, 10) || IntervalPicker.DEFAULT_MS;
  }

  static _write(ms) {
    if (IntervalPicker._isPreset(ms)) return { value: String(ms) };
    return { value: 'custom', minutes: Math.max(1, Math.round((ms || IntervalPicker.DEFAULT_CUSTOM_MINUTES * IntervalPicker.MINUTE_MS) / IntervalPicker.MINUTE_MS)) };
  }
}
