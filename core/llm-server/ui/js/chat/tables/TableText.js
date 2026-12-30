export default class TableText {
  static table(table) {
    return [table.columns, ...table.rows].map((cells) => TableText.line(cells)).join('\n');
  }

  static line(cells) {
    return cells.map((cell) => String(cell.text).replace(/[\t\r\n]+/g, ' ')).join('\t');
  }
}
