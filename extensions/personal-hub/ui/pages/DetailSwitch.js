import WidgetDom from '../widgets/WidgetDom.js';

export default class DetailSwitch {
  static ACTIVITY = 'activity';
  static DETAILS = 'details';
  static LABELS = { activity: 'Activity', details: 'Details' };

  static element(mode, onChange) {
    const seg = WidgetDom.el('div', { class: 'hub-seg hub-pp-switch', role: 'tablist', 'aria-label': 'Show' });
    for (const key of [DetailSwitch.ACTIVITY, DetailSwitch.DETAILS]) {
      seg.appendChild(WidgetDom.el('button', {
        type: 'button', role: 'tab', text: DetailSwitch.LABELS[key], data: { mode: key },
        class: key === mode ? 'is-on' : '', 'aria-selected': key === mode ? 'true' : 'false',
        on: { click: (e) => { DetailSwitch.apply(e.currentTarget.closest('.hub-pp-view'), key); onChange(key); } },
      }));
    }
    return seg;
  }

  static pane(mode, current, children) {
    return WidgetDom.el('div', { class: 'hub-pp-pane', data: { pane: mode }, hidden: mode !== current }, children);
  }

  static apply(view, mode) {
    if (!view) return;
    for (const pane of view.querySelectorAll('.hub-pp-pane')) pane.hidden = pane.dataset.pane !== mode;
    for (const button of view.querySelectorAll('.hub-pp-switch button')) {
      const on = button.dataset.mode === mode;
      button.classList.toggle('is-on', on);
      button.setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }
}
