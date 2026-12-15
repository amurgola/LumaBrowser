export default class LabOverrides {
  static PARAMS = [
    { key: 'steps', type: 'number', min: 1, max: 100, step: 1 },
    { key: 'sampler', type: 'select', options: ['', 'euler', 'euler_a', 'dpm++2m', 'dpm++2mv2', 'heun', 'lcm'] },
    { key: 'scheduler', type: 'select', options: ['', 'discrete', 'karras', 'beta', 'exponential', 'sgm_uniform'] },
    { key: 'strength', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'cfgScale', type: 'number', min: 0, max: 20, step: 0.5 },
    { key: 'seed', type: 'number', min: -1, max: 4294967295, step: 1 },
  ];

  constructor() {
    this._byStep = {};
  }

  all() {
    return this._byStep;
  }

  has(stepKey, key) {
    return !!(this._byStep[stepKey] && this._byStep[stepKey][key] != null);
  }

  value(stepKey, key) {
    return this.has(stepKey, key) ? this._byStep[stepKey][key] : null;
  }

  setParam(stepKey, param, raw) {
    if (raw === '' || raw == null) { this._clear(stepKey, param.key); return ''; }
    const value = param.type === 'number' ? Math.max(param.min, Math.min(param.max, Number(raw))) : raw;
    this._write(stepKey, param.key, value);
    return value;
  }

  setPrompt(stepKey, text, original) {
    if (text === (original || '')) this._clear(stepKey, 'prompt');
    else this._write(stepKey, 'prompt', text);
  }

  _write(stepKey, key, value) {
    this._byStep[stepKey] = this._byStep[stepKey] || {};
    this._byStep[stepKey][key] = value;
  }

  _clear(stepKey, key) {
    if (!this._byStep[stepKey]) return;
    delete this._byStep[stepKey][key];
    if (!Object.keys(this._byStep[stepKey]).length) delete this._byStep[stepKey];
  }
}
