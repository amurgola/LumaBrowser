import PageIcons from './PageIcons.js';

export default class Composer {
  static MAX_HEIGHT_PX = 160;
  static MAX_HISTORY = 100;
  static FLASH_MS = 2500;

  static TEMPLATES = {
    hint: '<span res-prop="text"></span>',
    'hint:send': '<span><b>enter</b> send · <b>shift+enter</b> line</span>',
    'hint:suggest': '<span><b>tab</b> takes the suggestion</span>',
    'hint:stop': '<span><b>esc</b> stop<span res-prop="text"></span></span>',
    'hint:approvalsOff': '<span class="r">approvals off</span>',
  };

  static initialState() {
    return {
      draft: '',
      suggestion: '',
      placeholder: 'Ask about this project…',
      hint: [],
      sendIcon: PageIcons.ICONS.send,
      stopIcon: PageIcons.ICONS.stop,
    };
  }

  static handlers(page) {
    return {
      typed: () => page.composer.typed(),
      composerKey: (_, event) => page.composer.keydown(event),
      send: () => page.submit(),
      stop: () => page.abort(),
    };
  }

  constructor(view, el, page) {
    this._view = view;
    this._el = el;
    this._page = page;
    this._history = [];
    this._historyIdx = -1;
  }

  get value() {
    return this._view.state.draft;
  }

  set value(text) {
    this._view.state.draft = text;
  }

  get suggestion() {
    return this._view.state.suggestion;
  }

  commit(text) {
    this._history.push(text);
    if (this._history.length > Composer.MAX_HISTORY) this._history.shift();
    this._historyIdx = -1;
    this._setDraft('');
  }

  focus() {
    this._el.input.focus();
  }

  insertText(text) {
    this._setDraft((this.value ? this.value + ' ' : '') + text);
    this.focus();
  }

  useText(text) {
    this._setDraft(text);
    this.focus();
  }

  grow() {
    this._view.flush();
    const input = this._el.input;
    const editor = this._editor();
    input.style.height = 'auto';
    input.style.height = Math.min(Composer.MAX_HEIGHT_PX, editor ? editor.surface.contentHeight() : input.scrollHeight) + 'px';
  }

  editorChanged() {
    this.paintHint();
    this.grow();
  }

  setSuggestion(text) {
    this._view.state.suggestion = text || '';
    this.paintHint();
  }

  setPlaceholder(text) {
    this._view.state.placeholder = text;
  }

  paintHint() {
    const parts = [this._hintLeft()];
    if (this._page.state.approval === 'never') parts.push(Composer._hintPart('approvalsOff'));
    this._view.state.hint = parts;
  }

  flashHint(text) {
    this._view.state.hint = [Composer._hintPart('flash', text)];
    setTimeout(() => this.paintHint(), Composer.FLASH_MS);
  }

  typed() {
    this.grow();
    this.paintHint();
  }

  keydown(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); this._page.submit(); return; }
    if (e.key === 'Tab' && this.suggestion && !this.value) { e.preventDefault(); this._takeSuggestion(); return; }
    if (e.key === 'Escape') { if (!this._showsEditorSuggestion()) this._onEscape(e); return; }
    if (e.key === 'ArrowUp' && !this.value && this._history.length) { e.preventDefault(); this._historyBack(); return; }
    if (e.key === 'ArrowDown' && this._historyIdx >= 0) { e.preventDefault(); this._historyForward(); }
  }

  _showsEditorSuggestion() {
    const editor = this._editor();
    return !!editor && editor.surface.isGhostShown();
  }

  _editor() {
    return this._page.writing ? this._page.writing.editorOf(this._el.input) : null;
  }

  _hintLeft() {
    const state = this._page.state;
    if (state.streaming) {
      if (state.turn.stopping) return Composer._hintPart('stopping', 'stopping…');
      return Composer._hintPart('stop', state.turn.followupsQueued ? ' · ' + state.turn.followupsQueued + ' queued' : '');
    }
    if ((this.suggestion && !this.value) || this._showsEditorSuggestion()) return Composer._hintPart('suggest');
    return Composer._hintPart('send');
  }

  static _hintPart(kind, text = '') {
    return { key: kind, kind, text };
  }

  _setDraft(text) {
    this.value = text;
    this.grow();
  }

  _takeSuggestion() {
    this._setDraft(this.suggestion);
    this.setSuggestion('');
  }

  _onEscape(e) {
    if (this._page.state.streaming) {
      e.preventDefault();
      this._page.abort();
    } else if (this.value) {
      this._setDraft('');
    }
  }

  _historyBack() {
    this._historyIdx = this._historyIdx < 0 ? this._history.length - 1 : Math.max(0, this._historyIdx - 1);
    this._setDraft(this._history[this._historyIdx]);
  }

  _historyForward() {
    this._historyIdx += 1;
    if (this._historyIdx >= this._history.length) {
      this._historyIdx = -1;
      this._setDraft('');
    } else {
      this._setDraft(this._history[this._historyIdx]);
    }
  }
}
