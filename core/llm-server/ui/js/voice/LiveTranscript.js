import ResonantView from '../resonant/ResonantView.js';

export default class LiveTranscript {
  static HOLDER_CLASS = 'cm-voice-transcript-holder';
  static MARKUP = '<div class="cm-voice-transcript" res-style="live ? \'cm-voice-transcript-live\' : \'\'">'
    + '<div class="cm-voice-transcript-bubble">'
    + '<span class="cm-voice-transcript-tag">You<span class="cm-voice-live-dot"></span></span>'
    + '<span class="cm-voice-transcript-text" res="text"></span></div></div>';

  constructor(getAnchor) {
    this._getAnchor = getAnchor;
    this._view = null;
    this._holder = null;
  }

  show(text, final) {
    const view = this._strip();
    if (view) view.set({ text: text || '', live: !final });
  }

  hide() {
    document.querySelectorAll(`.${LiveTranscript.HOLDER_CLASS}, .cm-voice-transcript`).forEach((el) => el.remove());
    this._view = null;
    this._holder = null;
  }

  _strip() {
    const anchor = this._getAnchor();
    const wrap = anchor && anchor.closest('.cm-composer-wrap');
    if (!wrap) return null;
    if (this._holder && this._holder.parentElement === wrap) return this._view;
    this._holder = document.createElement('div');
    this._holder.className = LiveTranscript.HOLDER_CLASS;
    this._holder.style.display = 'contents';
    wrap.insertBefore(this._holder, wrap.firstChild);
    this._view = new ResonantView({ markup: LiveTranscript.MARKUP, state: { text: '', live: true } }).mount(this._holder);
    return this._view;
  }
}
