import ResonantView from '../../../core/llm-server/ui/js/resonant/ResonantView.js';

export default class OverflowMenu {
  static MARKUP = '<div class="luma-menu" role="menu" res="entries" res-use="menuItem" res-use-by="kind" res-container '
    + 'res-attr="{ style: placement }"></div>';

  static EDGE_PX = 8;
  static GAP_PX = 4;

  static _open = null;

  static open(anchor, items) {
    OverflowMenu.close();
    const host = document.body.appendChild(document.createElement('div'));
    const actions = new Map();
    const view = OverflowMenu._view(items, actions).mount(host);
    view.flush();
    const menu = host.querySelector('.luma-menu');
    OverflowMenu._place(view, menu, anchor);
    OverflowMenu._listen(host, menu, anchor);
    OverflowMenu._focusFirst(menu);
    return menu;
  }

  static close() {
    if (!OverflowMenu._open) return;
    const { host, onDoc, onKey } = OverflowMenu._open;
    document.removeEventListener('mousedown', onDoc, true);
    document.removeEventListener('keydown', onKey, true);
    window.removeEventListener('resize', OverflowMenu.close);
    host.remove();
    OverflowMenu._open = null;
  }

  static _view(items, actions) {
    const entries = items.map((item, index) => OverflowMenu._entry(item, index, actions));
    return new ResonantView({
      markup: OverflowMenu.MARKUP,
      state: { entries, placement: 'visibility: hidden' },
      handlers: { menu: (entry, event) => OverflowMenu._pick(actions.get(entry.id), event) },
    });
  }

  static _entry(item, index, actions) {
    const id = `item-${index}`;
    if (item.sep) return { key: id, kind: 'sep', id };
    actions.set(id, item.onClick);
    return { key: id, kind: 'item', id, label: item.label, danger: item.danger === true, disabled: item.disabled === true };
  }

  static _pick(onClick, event) {
    event.stopPropagation();
    OverflowMenu.close();
    if (typeof onClick === 'function') onClick();
  }

  static _place(view, menu, anchor) {
    const rect = anchor.getBoundingClientRect();
    let left = rect.right - menu.offsetWidth;
    let top = rect.bottom + OverflowMenu.GAP_PX;
    if (left < OverflowMenu.EDGE_PX) left = OverflowMenu.EDGE_PX;
    if (top + menu.offsetHeight > window.innerHeight - OverflowMenu.EDGE_PX) {
      top = Math.max(OverflowMenu.EDGE_PX, rect.top - menu.offsetHeight - OverflowMenu.GAP_PX);
    }
    view.state.placement = `left: ${Math.round(left)}px; top: ${Math.round(top)}px;`;
    view.flush();
  }

  static _listen(host, menu, anchor) {
    const onDoc = (e) => { if (!menu.contains(e.target) && e.target !== anchor) OverflowMenu.close(); };
    const onKey = (e) => { if (e.key === 'Escape') OverflowMenu.close(); };
    document.addEventListener('mousedown', onDoc, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', OverflowMenu.close);
    OverflowMenu._open = { host, onDoc, onKey };
  }

  static _focusFirst(menu) {
    const first = menu.querySelector('button:not([disabled])');
    if (first) first.focus();
  }
}
