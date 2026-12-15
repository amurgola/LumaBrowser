import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';
import FieldForm from '../../../core/llm-server/ui/js/forms/FieldForm.js';
import StatusText from './StatusText.js';

export default class RunForm {
  static RESULT_CAP = 20000;

  static MARKUP = '<form class="sapi-form" res-onsubmit="res.submit">'
    + '<div class="luma-field-help ext-mt-0" res-display="noParams">This endpoint takes no parameters.</div>'
    + '<div class="sapi-fields"></div>'
    + '<div class="sapi-actions"><button type="submit" class="luma-btn luma-btn--sm primary" res="runLabel" res-attr="{ disabled: running }"></button></div>'
    + '<div class="sapi-result" res-display="resultShown" res-style="resultOk ? \'luma-code\' : \'luma-error\'">'
    + '<code res-display="resultOk" res="resultCode"></code><span res-display="!resultOk" res="resultFault"></span></div>'
    + '</form>';

  constructor({ site, endpoint, invoke, onRan }) {
    this._site = site;
    this._endpoint = endpoint;
    this._invoke = invoke;
    this._onRan = onRan || (() => {});
    this._fields = null;
    this._view = null;
  }

  mount(host) {
    const params = Array.isArray(this._endpoint.params) ? this._endpoint.params : [];
    this._view = new ResonantView({
      markup: RunForm.MARKUP,
      state: { noParams: !params.length, runLabel: 'Run', running: false, resultShown: false, resultOk: false, resultCode: '', resultFault: '' },
      handlers: { submit: (item, event) => { event.preventDefault(); this.submit(); } },
    }).mount(host);
    this._fields = new FieldForm({ fields: params.map((param) => RunForm._field(param)), idPrefix: `ext-sapi-param-${this._endpoint.id}` })
      .mount(host.querySelector('.sapi-fields'));
    this._view.flush();
    return this;
  }

  values() {
    const out = {};
    for (const [name, value] of Object.entries(this._fields ? this._fields.values() : {})) {
      if (value !== '' && value != null) out[name] = value;
    }
    return out;
  }

  async submit() {
    if (!this._view) return null;
    this._view.set({ running: true, runLabel: 'Running' });
    const values = this.values();
    let result;
    try {
      result = await this._invoke('run', this._site.id, this._endpoint.name, ResonantView.plain(values));
    } catch (err) {
      result = { success: false, error: err && err.message ? err.message : String(err) };
    }
    if (!this._view) return result;
    this._view.set({ running: false, runLabel: 'Run' });
    this.showResult(result);
    this._onRan(result, values);
    return result;
  }

  restore({ values, result }) {
    if (this._fields) this._fields.setValues(values);
    if (result) this.showResult(result);
  }

  showResult(result) {
    if (!this._view) return;
    const ok = !!(result && result.success);
    this._view.set({ resultShown: true, resultOk: ok, resultCode: ok ? RunForm.json(result.data) : '', resultFault: ok ? '' : RunForm._faultText(result) });
    this._view.flush();
  }

  unmount() {
    if (this._view) this._view.unmount();
    this._view = null;
    this._fields = null;
  }

  static json(data) {
    let text;
    try { text = JSON.stringify(data === undefined ? null : data, null, 2); } catch (_) { text = String(data); }
    return text.length > RunForm.RESULT_CAP ? `${text.slice(0, RunForm.RESULT_CAP)}\n... (truncated)` : text;
  }

  static _faultText(result) {
    return result && result.fault ? StatusText.fault(result.fault, result.advice) : ((result && result.error) || 'The run failed.');
  }

  static _field(param) {
    return {
      key: param.name,
      type: param.type || 'string',
      label: `${param.name}${param.required ? ' *' : ''}`,
      hint: param.description || '',
      placeholder: param.example !== undefined ? String(param.example) : (param.description || ''),
      value: param.default,
      step: param.type === 'number' ? 'any' : null,
    };
  }
}
