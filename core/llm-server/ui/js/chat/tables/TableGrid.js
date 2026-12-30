import Clipboard from '../../dom/Clipboard.js';
import TableSort from '../turns/TableSort.js';
import TableText from './TableText.js';

export default class TableGrid {
  static MAX_HEIGHT = 420;

  static ROWS_AREA = '.opengridjs-grid-rows-container';

  constructor(host, table, OpenGrid) {
    this._host = host;
    this._columns = table.columns;
    this._rows = [];
    this._numeric = [];
    this._scroll = { top: 0, left: 0 };
    this._grid = new OpenGrid(host, [], TableGrid.MAX_HEIGHT, this._setup());
    this._rememberScroll();
    this.update(table);
  }

  update(table) {
    if (!TableGrid._sameCells(this._columns, table.columns)) return false;
    if (table.rows.length < this._rows.length) this._replaceRows(table.rows);
    else table.rows.forEach((cells, index) => this._sendRow(index, cells));
    return true;
  }

  restoreScroll() {
    const area = this._host.querySelector(TableGrid.ROWS_AREA);
    if (!area) return;
    area.scrollTop = this._scroll.top;
    area.scrollLeft = this._scroll.left;
  }

  _setup() {
    return {
      theme: 'lumabrowser',
      dynamicRowHeight: true,
      columnSizing: 'content',
      autoHeight: true,
      contextMenuTitle: '',
      contextMenuOptions: [
        { actionName: 'Copy row', action: (record) => this._copyRow(record) },
        { actionName: 'Copy table', action: () => this._copyTable() },
      ],
      columnHeaderNames: this._columns.map((column, index) => ({
        columnName: TableGrid._field(index),
        columnNameDisplay: column.html || '&nbsp;',
        align: column.align,
        format: (value, record) => this._cellHtml(record, index),
        sortValue: (value) => this._sortKey(index, value),
      })),
    };
  }

  _rememberScroll() {
    const area = this._host.querySelector(TableGrid.ROWS_AREA);
    if (area) area.addEventListener('scroll', () => { this._scroll = { top: area.scrollTop, left: area.scrollLeft }; });
  }

  _sendRow(index, cells) {
    const known = this._rows[index];
    if (known && TableGrid._sameCells(known, cells)) return;
    this._rows[index] = cells;
    this._numeric = [];
    if (known) this._grid.updateRecordData(this._record(index, cells), { animate: false, redraw: true });
    else this._grid.appendData([this._record(index, cells)]);
  }

  _replaceRows(rows) {
    this._rows = rows.slice();
    this._numeric = [];
    this._grid.updateData(rows.map((cells, index) => this._record(index, cells)));
  }

  _record(index, cells) {
    const record = { id: TableGrid._id(index) };
    cells.forEach((cell, column) => { record[TableGrid._field(column)] = cell.text; });
    return record;
  }

  _cellsOf(record) {
    return (record && this._rows[Number(String(record.id).slice(1))]) || [];
  }

  _cellHtml(record, column) {
    const cell = this._cellsOf(record)[column];
    return cell ? cell.html : '';
  }

  _sortKey(column, text) {
    if (this._numeric[column] === undefined) this._numeric[column] = this._isNumeric(column);
    if (!this._numeric[column]) return String(text).toLowerCase();
    const number = TableSort.number(text);
    return number === null ? Infinity : number;
  }

  _isNumeric(column) {
    const texts = this._rows.map((cells) => (cells[column] ? cells[column].text : '')).filter((text) => text !== '');
    return texts.length > 0 && texts.every((text) => TableSort.number(text) !== null);
  }

  _copyRow(record) {
    return Clipboard.copyText(TableText.line(this._cellsOf(record)));
  }

  _copyTable() {
    return Clipboard.copyText(TableText.table({ columns: this._columns, rows: this._rows }));
  }

  static _id(index) {
    return 'r' + index;
  }

  static _field(column) {
    return 'c' + column;
  }

  static _sameCells(a, b) {
    return a.length === b.length && a.every((cell, index) => cell.html === b[index].html && (cell.align || '') === (b[index].align || ''));
  }
}
