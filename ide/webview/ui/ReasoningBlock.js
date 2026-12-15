export default class ReasoningBlock {
  constructor(transcript, open) {
    this._transcript = transcript;
    this._startedAt = Date.now();
    this._row = transcript.push({ kind: 'reasoning', open: !!open, headText: 'thinking…', text: '' });
  }

  get text() {
    return this._row.text;
  }

  set text(value) {
    this._row.text = value;
    if (this._row.open) this._transcript.autoscroll();
  }

  get chars() {
    return this._row.text.length;
  }

  seal() {
    if (!this._row.text.trim()) {
      this._transcript.remove(this._row);
      return;
    }
    const secs = Math.max(0.1, (Date.now() - this._startedAt) / 1000);
    this._row.headText = 'thought for ' + secs.toFixed(secs < 10 ? 1 : 0) + 's';
  }
}
