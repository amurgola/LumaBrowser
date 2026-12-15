export default class WatcherForm {
  static TEST_RESULT_MS = 6000;

  static RESULT_STYLE = 'margin-top: 0;';

  static INITIAL_STATE = {
    urlPattern: '', sendTo: '', note: '', method: '*', captureHeaders: false, captureBody: false, formError: '',
    testing: false, testLabel: 'Send a test', testResult: '', testStyle: WatcherForm.RESULT_STYLE,
  };

  constructor(view) {
    this._view = view;
    this._testTimer = null;
  }

  read() {
    const state = this._view.state;
    return {
      urlPattern: String(state.urlPattern || '').trim(),
      sendTo: String(state.sendTo || '').trim(),
      note: String(state.note || '').trim(),
      method: state.method,
      captureHeaders: !!state.captureHeaders,
      captureBody: !!state.captureBody,
    };
  }

  clear() {
    this._show({ urlPattern: '', sendTo: '', note: '', method: '*', captureHeaders: false, captureBody: false, formError: '' });
  }

  setError(message) {
    this._show({ formError: message || '' });
  }

  setTesting(busy) {
    this._show({ testing: busy, testLabel: busy ? 'Sending' : 'Send a test' });
  }

  setTestResult(message, ok) {
    const color = ok === undefined ? '' : ` color: ${ok ? 'var(--good)' : 'var(--bad)'};`;
    this._show({ testResult: message || '', testStyle: WatcherForm.RESULT_STYLE + color });
    if (this._testTimer) clearTimeout(this._testTimer);
    if (message) this._testTimer = setTimeout(() => this._show({ testResult: '' }), WatcherForm.TEST_RESULT_MS);
  }

  dispose() {
    if (this._testTimer) clearTimeout(this._testTimer);
    this._testTimer = null;
  }

  _show(values) {
    this._view.set(values).flush();
  }
}
