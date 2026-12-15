import EditorFeature from '../EditorFeature.js';
import EditorStatus from '../EditorStatus.js';
import ResonantView from '../../resonant/ResonantView.js';

const STAR_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"'
  + ' stroke-linejoin="round" aria-hidden="true">'
  + '<path d="M9.94 15.5A2 2 0 0 0 8.5 14.06l-6.13-1.58a.5.5 0 0 1 0-.96L8.5 9.94A2 2 0 0 0 9.94 8.5l1.58-6.13a.5.5 0 0 1 .96 0'
  + 'l1.58 6.13a2 2 0 0 0 1.44 1.44l6.13 1.58a.5.5 0 0 1 0 .96l-6.13 1.58a2 2 0 0 0-1.44 1.44l-1.58 6.13a.5.5 0 0 1-.96 0z"/>'
  + '<path d="M20 3v4M22 5h-4"/></svg>';
const STOP_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2.5" fill="currentColor"/></svg>';

export default class AssistStar extends EditorFeature {
  static ID = 'assist';
  static TOOL = 'assist';
  static DEFAULT_TITLE = 'Rewrite with AI';
  static BUTTON = '<button type="button" class="pe-rail-button pe-star" res="icon" res-html'
    + ' res-style="working ? \'is-stop\' : \'\'" res-attr="{ hidden: !offered, title: label, \'aria-label\': label }"'
    + ' res-onclick="res.press"></button>';

  attach(editor) {
    super.attach(editor);
    this._request = null;
    this._view = new ResonantView({
      state: { offered: false, working: false, icon: STAR_ICON, label: AssistStar.DEFAULT_TITLE },
      handlers: { press: () => this._onClick() },
    }).mount(editor.addRailButton(AssistStar.BUTTON));
    this.refresh();
  }

  detach() {
    this.stop();
  }

  onContext() {
    this.refresh();
  }

  isBusy() {
    return this.isWorking();
  }

  refresh() {
    const assist = this.editor.context().assist;
    const offered = !!(assist && assist.prompt && this.editor.offers(AssistStar.TOOL));
    this.editor.host.classList.toggle('pe-has-star', offered);
    this._view.set({ offered }).flush();
    if (!this.isWorking()) this._showIdle();
    if (!offered) this.stop();
  }

  isWorking() {
    return !!this._request;
  }

  stop() {
    if (!this._request) return;
    this._request.abort();
    this._finish();
  }

  _onClick() {
    if (this.isWorking()) this.stop(); else this._run();
  }

  async _run() {
    const request = new AbortController();
    const original = this.editor.surface.text;
    this._request = request;
    this._showWorking();
    try {
      const result = await this.editor.runTool(AssistStar.TOOL, { text: original }, request.signal);
      if (this._request !== request) return;
      this._finish();
      this._apply(original, result || {});
    } catch (error) {
      if (this._request !== request) return;
      this._finish();
      this.editor.status(EditorStatus.ASSIST_FAILED, error.message);
    }
  }

  _apply(original, result) {
    if (result.error) { this.editor.status(EditorStatus.ASSIST_FAILED, result.error); return; }
    if (result.text && this.editor.surface.text === original) {
      this.editor.replace(0, original.length, result.text, { source: 'assist', label: (this.editor.context().assist || {}).title });
    }
    this.editor.status(EditorStatus.IDLE);
  }

  _finish() {
    this._request = null;
    this._showIdle();
  }

  _showWorking() {
    this.editor.surface.setReadOnly(true);
    this.editor.host.classList.add('is-working');
    this._view.set({ working: true, icon: STOP_ICON, label: 'Stop' }).flush();
    this.editor.lock(EditorStatus.ASSISTING);
  }

  _showIdle() {
    this.editor.surface.setReadOnly(false);
    this.editor.host.classList.remove('is-working');
    const label = (this.editor.context().assist || {}).title || AssistStar.DEFAULT_TITLE;
    this._view.set({ working: false, icon: STAR_ICON, label }).flush();
  }
}
