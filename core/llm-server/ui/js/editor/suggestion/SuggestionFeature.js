import EditorFeature from '../EditorFeature.js';
import EditorStatus from '../EditorStatus.js';
import SuggestionTrigger from './SuggestionTrigger.js';
import CodeSuggestionTrigger from './CodeSuggestionTrigger.js';

const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta'];
const TRIGGERS = { code: CodeSuggestionTrigger };

export default class SuggestionFeature extends EditorFeature {
  static ID = 'suggestion';
  static TOOL = 'suggestion';
  static IDLE_MS = 500;
  static ACCEPT_KEYS = ['Tab', 'ArrowRight'];

  attach(editor) {
    super.attach(editor);
    this._request = null;
    this._removeIdleWatch = editor.resonant.addCallback('draft', () => this.suggest(), { debounce: SuggestionFeature.IDLE_MS });
  }

  detach() {
    this._cancelRequest();
    if (this._removeIdleWatch) this._removeIdleWatch();
  }

  onInput() {
    this.dismiss();
  }

  onPress() {
    this.dismiss();
  }

  onBlur() {
    this.dismiss();
  }

  onContext() {
    this.dismiss();
  }

  onKey(event) {
    const surface = this.editor.surface;
    const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
    const suggestion = surface.ghostAt(surface.selection.start);
    if (suggestion && !modified && SuggestionFeature.ACCEPT_KEYS.includes(event.key)) {
      event.preventDefault();
      this._accept(suggestion);
      return true;
    }
    if (event.key === 'Escape' && (surface.isGhostShown() || this._request)) {
      event.preventDefault();
      this.dismiss();
      return true;
    }
    if (!MODIFIER_KEYS.includes(event.key)) surface.hideGhost();
    return false;
  }

  dismiss() {
    const surface = this.editor.surface;
    const hadSomething = surface.isGhostShown() || this._request;
    this._cancelRequest();
    surface.hideGhost();
    if (hadSomething) this.editor.status(EditorStatus.IDLE);
  }

  async suggest() {
    const { editor } = this;
    const surface = editor.surface;
    if (!surface.hasFocus() || surface.isComposing() || editor.isBusy() || editor.isCursorHeld() || !editor.offers(SuggestionFeature.TOOL)) return;
    const { start, end } = surface.selection;
    const at = this._trigger().at(surface.text, start, end);
    if (!at) return;
    const request = this._startRequest();
    try {
      const result = await editor.runTool(SuggestionFeature.TOOL, at, request.signal);
      if (this._request !== request) return;
      this._request = null;
      if (result && result.error && !result.aborted) editor.status(EditorStatus.FAILED, result.error);
      else this._showIfStillHere(at, result && result.suggestion);
    } catch (error) {
      if (this._request !== request) return;
      this._request = null;
      editor.status(EditorStatus.FAILED, error.message);
    }
  }

  _trigger() {
    return TRIGGERS[this.editor.context().contextType] || SuggestionTrigger;
  }

  _showIfStillHere(at, suggestion) {
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    const unchanged = surface.text === at.before + at.after && start === at.before.length && start === end;
    if (!suggestion || !unchanged) {
      this.editor.status(EditorStatus.IDLE);
      return;
    }
    const shown = surface.showGhost(start, suggestion);
    this.editor.status(shown ? EditorStatus.SHOWN : EditorStatus.IDLE);
  }

  _accept(suggestion) {
    const { start, end } = this.editor.surface.selection;
    this.editor.surface.hideGhost();
    this.editor.replace(start, end, suggestion, { source: 'suggestion' });
  }

  _startRequest() {
    this._cancelRequest();
    const controller = new AbortController();
    this._request = controller;
    this.editor.status(EditorStatus.SUGGESTING);
    return controller;
  }

  _cancelRequest() {
    if (!this._request) return;
    this._request.abort();
    this._request = null;
  }
}
