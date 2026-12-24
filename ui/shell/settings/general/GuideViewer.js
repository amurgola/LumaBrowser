import MarkdownRenderer from '../../../../core/llm-server/ui/js/markdown/MarkdownRenderer.js';
import ResonantView from '../../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class GuideViewer {
  static MARKUP = '<div class="gs-guide-content">'
    + '<button class="gs-guide-close" res-onclick="res.close">Close</button>'
    + '<div res="guideHtml" res-html></div>'
    + '</div>';

  constructor({ feedback }) {
    this._feedback = feedback;
  }

  async show(type) {
    const result = await window.electronAPI.getGuide(type);
    if (!result.success) { this._feedback.toast(result.error || 'Guide not found', 'bad'); return; }
    const overlay = GuideViewer._overlay();
    const view = new ResonantView({
      markup: GuideViewer.MARKUP,
      state: { guideHtml: MarkdownRenderer.render(result.content) },
      handlers: {
        close: () => GuideViewer._close(view, overlay),
        backdrop: (_item, event) => { if (event.target === overlay) GuideViewer._close(view, overlay); },
      },
    });
    document.body.appendChild(overlay);
    view.mount(overlay);
  }

  static _overlay() {
    const overlay = document.createElement('div');
    overlay.className = 'gs-guide-modal';
    overlay.setAttribute('res-onclick', 'res.backdrop');
    return overlay;
  }

  static _close(view, overlay) {
    view.unmount();
    overlay.remove();
  }
}
