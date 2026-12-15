import ResonantView from '../../../llm-server/ui/js/resonant/ResonantView.js';
import NetErrorText from './NetErrorText.js';

export default class ErrorPage {
  constructor(win, doc) {
    this._win = win;
    this._doc = doc;
    this._failure = ErrorPage.parse(win.location.search);
    this._view = new ResonantView({
      templates: { hint: '<li res-prop="text"></li>' },
      state: ErrorPage.wording(this._failure),
      handlers: { reload: () => this._reload(), back: () => this._win.history.back() },
    });
  }

  start() {
    this._view.mount(this._doc.body);
  }

  settled() {
    return this._view.settled();
  }

  static parse(search) {
    const q = new URLSearchParams(search);
    const url = q.get('url') || '';
    let host = '';
    try { host = new URL(url).hostname; } catch (_) {}
    return { code: parseInt(q.get('code') || '0', 10), url, desc: q.get('desc') || '', host };
  }

  static wording({ code, url, desc, host }) {
    const info = NetErrorText.describe(code, desc, host);
    return {
      title: info.title,
      message: info.message,
      url,
      hints: info.hints.map((text, index) => ({ key: `hint-${index}`, text })),
      codeLine: ErrorPage.codeLine(desc, code),
    };
  }

  static codeLine(desc, code) {
    if (!desc) return '';
    return desc + (code ? ' (' + code + ')' : '');
  }

  _reload() {
    if (this._failure.url) this._win.location.href = this._failure.url;
    else this._win.location.reload();
  }
}
