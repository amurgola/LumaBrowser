import EditorFeature from '../EditorFeature.js';
import TextHistory from './TextHistory.js';
import HistoryPanel from './HistoryPanel.js';

export default class HistoryFeature extends EditorFeature {
  static ID = 'history';

  attach(editor) {
    super.attach(editor);
    const surface = editor.surface;
    this._history = TextHistory.restore(editor.options.history, surface.text, () => editor.now());
    const button = editor.addRailButton(HistoryPanel.BUTTON);
    const panel = editor.addPanel(HistoryPanel.MARKUP);
    this._panel = new HistoryPanel({ panel, button }, this._history, {
      restore: (text) => editor.replace(0, surface.text.length, text, { source: 'restore' }),
      preview: (segments) => surface.showPreview(segments),
      now: () => editor.now(),
    });
    panel.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !this._panel.back()) return;
      event.preventDefault();
      if (!this._panel.isOpen()) editor.focus();
    });
  }

  onChange(text, change) {
    if (!this._history.observe(text, change)) return;
    this._panel.refresh();
    this.editor.notify('history', this._history.toJSON());
  }

  onKey(event) {
    if (event.key !== 'Escape' || !this._panel.back()) return false;
    event.preventDefault();
    return true;
  }

  onOutsidePress() {
    this._panel.close();
  }

  dismiss() {
    this._panel.close();
  }

  areaVersions(start, end) {
    return this._history.areaVersions(start, end);
  }
}
