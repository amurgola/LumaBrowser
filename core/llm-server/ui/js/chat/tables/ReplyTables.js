
import HtmlPatcher from '../../dom/HtmlPatcher.js';
import ReplyTableReader from './ReplyTableReader.js';
import TableGrid from './TableGrid.js';

export default class ReplyTables {
  static SELECTOR = '.cm-asst-body table';

  static HOST_CLASS = 'cm-table-grid';

  static LIVE_TURN = '.cm-turn[data-streaming="1"]';

  static MARGIN_PX = 600;

  constructor(ctx) {
    this._ctx = ctx;
    this._grids = new WeakMap();
    this._failed = new WeakSet();
    this._near = null;
  }

  install() {
    const scroll = this._ctx.els.scroll;
    if (!this._gridClass() || typeof MutationObserver !== 'function') return;
    if (typeof IntersectionObserver === 'function') {
      this._near = new IntersectionObserver((entries) => this._onNear(entries), { root: scroll, rootMargin: ReplyTables.MARGIN_PX + 'px 0px' });
    }
    new MutationObserver((records) => this._onAdded(records)).observe(scroll, { childList: true, subtree: true });
  }

  carry(liveBody, body) {
    if (!liveBody || !body) return;
    const hosts = [...liveBody.querySelectorAll('.' + ReplyTables.HOST_CLASS)];
    const tables = [...body.querySelectorAll('table')].filter((table) => ReplyTableReader.gridable(table));
    hosts.forEach((host, index) => {
      const grid = this._grids.get(host);
      const table = tables[index];
      if (!grid || !table || !grid.update(ReplyTableReader.read(table))) return;
      table.replaceWith(host);
      grid.restoreScroll();
    });
  }

  _gridClass() {
    return typeof OpenGrid === 'function' ? OpenGrid : undefined;
  }

  _onAdded(records) {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType !== 1) continue;
        const tables = node.matches(ReplyTables.SELECTOR) ? [node] : node.querySelectorAll(ReplyTables.SELECTOR);
        for (const table of tables) this._consider(table);
      }
      for (const node of record.removedNodes) this._forget(node);
    }
  }

  _forget(node) {
    if (!this._near || node.nodeType !== 1) return;
    const tables = node.tagName === 'TABLE' ? [node] : node.querySelectorAll('table');
    for (const table of tables) this._near.unobserve(table);
  }

  _consider(table) {
    if (!table.isConnected || this._failed.has(table) || !ReplyTableReader.gridable(table)) return;
    if (this._drawNow(table)) this._mount(table);
    else this._near.observe(table);
  }

  _drawNow(table) {
    if (!this._near || table.closest(ReplyTables.LIVE_TURN)) return true;
    const view = this._ctx.els.scroll.getBoundingClientRect();
    const box = table.getBoundingClientRect();
    return box.bottom > view.top - ReplyTables.MARGIN_PX && box.top < view.bottom + ReplyTables.MARGIN_PX;
  }

  _onNear(entries) {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      this._near.unobserve(entry.target);
      if (entry.target.isConnected) this._mount(entry.target);
    }
  }

  _mount(table) {
    const host = table.ownerDocument.createElement('div');
    host.className = ReplyTables.HOST_CLASS;
    table.replaceWith(host);
    try {
      const grid = new TableGrid(host, ReplyTableReader.read(table), this._gridClass());
      this._grids.set(host, grid);
      HtmlPatcher.island(host, (fresh) => ReplyTableReader.gridable(fresh) && grid.update(ReplyTableReader.read(fresh)));
    } catch (error) {
      this._failed.add(table);
      host.replaceWith(table);
      console.warn('[ReplyTables] table left as a table:', error);
    }
  }
}
