import EditorFeature from '../EditorFeature.js';
import EditorStatus from '../EditorStatus.js';
import SuggestionOffer from './SuggestionOffer.js';
import SuggestionTrigger from './SuggestionTrigger.js';
import CodeSuggestionTrigger from './CodeSuggestionTrigger.js';

const MODIFIER_KEYS = ['Shift', 'Control', 'Alt', 'Meta'];
const TRIGGERS = { code: CodeSuggestionTrigger };

export default class SuggestionFeature extends EditorFeature {
  static ID = 'suggestion';
  static TOOL = 'suggestion';
  static IDLE_MS = 500;
  static ACCEPT_KEYS = ['Tab', 'ArrowRight'];
  static ACCEPT_WORD_KEY = 'ArrowRight';

  attach(editor) {
    super.attach(editor);
    this._request = null;
    this._offer = null;
    this._removeIdleWatch = editor.resonant.addCallback('draft', () => this.suggest(), { debounce: SuggestionFeature.IDLE_MS });
  }

  detach() {
    this._cancelRequest();
    if (this._removeIdleWatch) this._removeIdleWatch();
  }

  onInput() {
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    if (this._offer && !this._showRemainder(this._offer)) this._dropOffer();
    if (this._request && (start !== end || this._request.offer.typedSince(surface.text, start) == null)) this.dismiss();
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
    if (suggestion && SuggestionFeature._asksForWord(event)) {
      event.preventDefault();
      this._accept(SuggestionOffer.nextWord(suggestion));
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
    this._offer = null;
    surface.hideGhost();
    if (hadSomething) this.editor.status(EditorStatus.IDLE);
  }

  async suggest() {
    const { editor } = this;
    const surface = editor.surface;
    if (!surface.hasFocus() || surface.isComposing() || editor.isBusy() || editor.isCursorHeld() || !editor.offers(SuggestionFeature.TOOL)) return;
    const { start, end } = surface.selection;
    if (surface.ghostAt(start)) return;
    if (this._awaitsAnswerFor(surface.text, start, end)) return;
    const at = this._trigger().at(surface.text, start, end);
    if (!at) return;
    const request = this._startRequest(at);
    try {
      const result = await editor.runTool(SuggestionFeature.TOOL, at, request.controller.signal);
      if (this._request !== request) return;
      this._request = null;
      if (result && result.error && !result.aborted) editor.status(EditorStatus.FAILED, result.error);
      else this._showAnswer(request, result && result.suggestion);
    } catch (error) {
      if (this._request !== request) return;
      this._request = null;
      editor.status(EditorStatus.FAILED, error.message);
    }
  }

  _trigger() {
    return TRIGGERS[this.editor.context().contextType] || SuggestionTrigger;
  }

  static _asksForWord(event) {
    return event.key === SuggestionFeature.ACCEPT_WORD_KEY && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey;
  }

  _awaitsAnswerFor(text, start, end) {
    const request = this._request;
    if (!request || start !== end || request.offer.typedSince(text, start) == null) return false;
    request.askedAgain = true;
    return true;
  }

  _showAnswer(request, suggestion) {
    const offer = request.offer.answeredWith(suggestion);
    if (this._showRemainder(offer)) {
      this._offer = offer;
      this.editor.status(EditorStatus.SHOWN);
      return;
    }
    this.editor.status(EditorStatus.IDLE);
    const surface = this.editor.surface;
    if (request.askedAgain && offer.typedSince(surface.text, surface.selection.start)) this.suggest();
  }

  _showRemainder(offer) {
    const surface = this.editor.surface;
    const { start, end } = surface.selection;
    const remainder = start === end ? offer.remainderAt(surface.text, start) : '';
    return !!remainder && surface.showGhost(start, remainder);
  }

  _dropOffer() {
    this._offer = null;
    this.editor.surface.hideGhost();
    this.editor.status(EditorStatus.IDLE);
  }

  _accept(text) {
    const { start, end } = this.editor.surface.selection;
    this.editor.surface.hideGhost();
    this.editor.replace(start, end, text, { source: 'suggestion' });
  }

  _startRequest(at) {
    this._cancelRequest();
    this._offer = null;
    this._request = { controller: new AbortController(), offer: new SuggestionOffer(at), askedAgain: false };
    this.editor.status(EditorStatus.SUGGESTING);
    return this._request;
  }

  _cancelRequest() {
    if (!this._request) return;
    this._request.controller.abort();
    this._request = null;
  }
}
