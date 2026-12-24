import ResonantView from '../resonant/ResonantView.js';
import UiParts from '../templates/UiParts.js';
import ChatExtStyles from './ChatExtStyles.js';

export default class QuickPrompt {
  static MARKUP = '<div class="luma-modal-overlay" res-onclick="res.backdrop"><div class="luma-modal cm-quick-prompt">'
    + '<div class="luma-modal-head"><div class="luma-modal-title" res="title"></div></div>'
    + '<div class="luma-modal-body luma-field"><textarea res="text" data-writing-help="Quick prompt"></textarea></div>'
    + '<div class="luma-modal-foot">'
    + UiParts.button({ label: 'Cancel', on: 'cancel' })
    + UiParts.button({ label: 'OK', on: 'confirm', tone: 'primary' })
    + '</div></div></div>';

  static open(title) {
    return new Promise((resolve) => {
      ChatExtStyles.ensure();
      const host = document.createElement('div');
      document.body.appendChild(host);
      let view = null;
      const close = (value) => { view.unmount(); host.remove(); resolve(value); };
      view = new ResonantView({
        markup: QuickPrompt.MARKUP,
        state: { title: title || 'Enter text', text: '' },
        handlers: {
          cancel: () => close(null),
          confirm: () => close(String(view.state.text || '').trim() || null),
          backdrop: (_item, event) => { if (event.target === event.currentTarget) close(null); },
        },
      }).mount(host);
      setTimeout(() => { const box = host.querySelector('textarea'); if (box) box.focus(); }, 0);
    });
  }
}
