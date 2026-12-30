export default class ReplyTableReader {
  static UNGRIDDABLE = 'img, video, table';

  static gridable(table) {
    if (!table || table.tagName !== 'TABLE') return false;
    if (table.closest('.cm-widget') || table.querySelector(ReplyTableReader.UNGRIDDABLE)) return false;
    return !!(table.tHead && table.tHead.rows[0] && table.tHead.rows[0].cells.length);
  }

  static read(table) {
    const columns = [...table.tHead.rows[0].cells].map((cell) => ({
      ...ReplyTableReader._cell(cell),
      align: cell.getAttribute('align') || '',
    }));
    const body = table.tBodies[0];
    const rows = body ? [...body.rows].map((row) => columns.map((column, index) => ReplyTableReader._cell(row.cells[index]))) : [];
    return { columns, rows };
  }

  static _cell(cell) {
    return cell ? { html: cell.innerHTML, text: cell.textContent.trim() } : { html: '', text: '' };
  }
}
