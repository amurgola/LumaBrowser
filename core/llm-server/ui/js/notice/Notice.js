import ResonantView from '../resonant/ResonantView.js';
import UiTemplates from '../templates/UiTemplates.js';

export default class Notice {
  static KINDS = UiTemplates.NOTICE_KINDS;

  static DISMISS_LABEL = UiTemplates.NOTICE_DISMISS_LABEL;

  static MARKUP = '<div res="notices" res-use="notice" res-container></div>';

  static render(notice, onDismiss = null) {
    const dismissible = typeof onDismiss === 'function';
    const action = notice && notice.action && typeof notice.action.run === 'function' ? notice.action : null;
    const host = document.createElement('div');
    new ResonantView({
      markup: Notice.MARKUP,
      state: { notices: [UiTemplates.notice(notice, { dismissible })] },
      handlers: {
        noticeAction: () => { if (action) action.run(); },
        dismissNotice: () => { if (dismissible) onDismiss(); },
      },
    }).mount(host).flush();
    const box = host.querySelector('.luma-notice');
    box.remove();
    return box;
  }

  static kindOf(kind) {
    return UiTemplates.noticeKind(kind);
  }
}
