const ZipSizeGuard = require('./ZipSizeGuard');

class WorkbookText {
  static MAX_ROWS_PER_SHEET = 10000;
  static MAX_COLUMNS = 200;
  static MAX_UNPACKED_BYTES = 100 * 1024 * 1024;
  static PREVIEW_ROWS = 2;
  static PREVIEW_CHARS = 300;
  static READ_OPTIONS = {
    type: 'buffer', dense: true, cellDates: true, cellFormula: false, cellHTML: false, cellStyles: false, bookVBA: false,
  };

  static async read(bytes, { kind, maxChars, name = '' }) {
    if (kind === 'xlsx') {
      const size = await ZipSizeGuard.check(bytes, WorkbookText.MAX_UNPACKED_BYTES);
      if (!size.ok) return size;
    }
    const opened = WorkbookText._open(bytes);
    if (!opened.ok) return opened;
    return new WorkbookText(opened.workbook, maxChars, name).render();
  }

  static _open(bytes) {
    try {
      const options = { ...WorkbookText.READ_OPTIONS, sheetRows: WorkbookText.MAX_ROWS_PER_SHEET };
      return { ok: true, workbook: WorkbookText._sheetjs().read(bytes, options) };
    } catch (err) {
      const detail = String((err && err.message) || err);
      return { ok: false, problem: /password|encrypt/i.test(detail) ? 'encrypted' : 'corrupt', detail };
    }
  }

  static _sheetjs() {
    return require('xlsx');
  }

  constructor(workbook, maxChars, name) {
    this._workbook = workbook;
    this._maxChars = maxChars;
    this._name = name;
  }

  render() {
    const sheets = this._workbook.SheetNames.map((sheetName, index) => this._sheet(sheetName, index));
    const sections = this._sections(sheets);
    return {
      ok: true,
      text: [this._overview(sheets), ...sections].join('\n\n'),
      description: `Excel workbook, ${WorkbookText._count(sheets.length, 'sheet')}`,
      cutNote: WorkbookText._cutNote(sheets),
    };
  }

  _sheet(sheetName, index) {
    const sheet = this._workbook.Sheets[sheetName] || {};
    const rows = WorkbookText._rows(sheet['!data'] || []);
    const columns = rows.reduce((widest, row) => Math.max(widest, row.cells.length), 0);
    return {
      number: index + 1,
      name: sheetName,
      hidden: this._isHidden(index),
      rows,
      columns,
      totalRows: WorkbookText._lastRow(sheet['!fullref'] || sheet['!ref']),
      parsedRows: WorkbookText._lastRow(sheet['!ref']),
      shownRows: rows.length,
      omitted: false,
    };
  }

  _isHidden(index) {
    const meta = this._workbook.Workbook && this._workbook.Workbook.Sheets && this._workbook.Workbook.Sheets[index];
    return !!(meta && meta.Hidden);
  }

  static _rows(data) {
    const rows = [];
    for (let r = 0; r < data.length; r++) {
      const cells = WorkbookText._cells(data[r]);
      if (cells.length) rows.push({ number: r + 1, cells });
    }
    return rows;
  }

  static _cells(row) {
    if (!row) return [];
    const width = Math.min(row.length, WorkbookText.MAX_COLUMNS);
    const cells = [];
    for (let c = 0; c < width; c++) cells.push(WorkbookText.cellText(row[c]));
    while (cells.length && !cells[cells.length - 1]) cells.pop();
    return cells;
  }

  static cellText(cell) {
    if (!cell) return '';
    return WorkbookText._escape(WorkbookText._value(cell));
  }

  static _value(cell) {
    if (cell.v == null) return cell.w || '';
    if (cell.t === 'd') return WorkbookText._date(cell.v);
    if (cell.t === 'n') return WorkbookText._number(cell.v);
    if (cell.t === 'b') return cell.v ? 'TRUE' : 'FALSE';
    if (cell.t === 'e') return cell.w || '#ERROR';
    return String(cell.v);
  }

  static _number(value) {
    return Number.isInteger(value) ? String(value) : String(Number(value.toPrecision(15)));
  }

  static _date(value) {
    if (!(value instanceof Date) || Number.isNaN(value.getTime())) return String(value);
    const iso = value.toISOString();
    const time = iso.slice(11, 19).replace(/:00$/, '');
    if (value.getUTCFullYear() < 1900) return time;
    return time === '00:00' ? iso.slice(0, 10) : `${iso.slice(0, 10)} ${time}`;
  }

  static _escape(text) {
    return String(text).replace(/\s*[\r\n]+\s*/g, ' ').replace(/\|/g, '\\|').trim();
  }

  _sections(sheets) {
    const sections = [];
    let budget = this._maxChars;
    for (const sheet of sheets) {
      if (budget <= 0) {
        sheet.omitted = true;
        sheet.shownRows = 0;
        continue;
      }
      const section = WorkbookText._section(sheet, budget);
      budget = sheet.shownRows < sheet.rows.length ? 0 : budget - section.length;
      sections.push(section);
    }
    return sections;
  }

  static _section(sheet, budget) {
    const lines = [`## Sheet ${sheet.number}: ${sheet.name} (${WorkbookText._size(sheet)})`];
    if (!sheet.rows.length) return `${lines[0]}\n\n(This sheet is empty.)`;
    const header = WorkbookText._tableHeader(sheet.columns);
    let used = lines[0].length + header.length;
    let shown = 0;
    for (const row of sheet.rows) {
      const line = `| ${row.number} | ${WorkbookText._padded(row.cells, sheet.columns).join(' | ')} |`;
      if (used + line.length + 1 > budget && shown > 0) break;
      lines.push(line);
      used += line.length + 1;
      shown += 1;
    }
    sheet.shownRows = shown;
    return `${lines[0]}\n\n${header}\n${lines.slice(1).join('\n')}`;
  }

  static _tableHeader(columns) {
    const letters = [];
    for (let c = 0; c < columns; c++) letters.push(WorkbookText._sheetjs().utils.encode_col(c));
    return `| row | ${letters.join(' | ')} |\n|${' --- |'.repeat(columns + 1)}`;
  }

  static _padded(cells, columns) {
    return cells.length >= columns ? cells : cells.concat(new Array(columns - cells.length).fill(''));
  }

  _overview(sheets) {
    const title = `Excel workbook${this._name ? ` "${this._name}"` : ''}, ${WorkbookText._count(sheets.length, 'sheet')}:`;
    const lines = sheets.map((sheet) => WorkbookText._overviewLine(sheet));
    return [
      title,
      lines.join('\n'),
      'Each sheet follows as a Markdown table under "## Sheet <number>: <name>". Its first column is the spreadsheet '
        + 'row number and the column letters are Excel\'s, so a cell is "column letter + row". Use "find" with a sheet '
        + 'heading, a column name or a value to jump there.',
    ].join('\n\n');
  }

  static _overviewLine(sheet) {
    const head = `${sheet.number}. ${sheet.name}${sheet.hidden ? ' (hidden)' : ''}: ${WorkbookText._size(sheet)}`;
    const coverage = WorkbookText._coverage(sheet);
    const preview = sheet.rows.slice(0, WorkbookText.PREVIEW_ROWS)
      .map((row) => `Row ${row.number}: ${WorkbookText._previewText(row.cells)}`);
    return [head + (coverage ? ` (${coverage})` : '') + '.', ...preview.map((line) => `   ${line}`)].join('\n');
  }

  static _previewText(cells) {
    const text = cells.filter(Boolean).join(' | ');
    return text.length > WorkbookText.PREVIEW_CHARS ? `${text.slice(0, WorkbookText.PREVIEW_CHARS)}...` : text;
  }

  static _size(sheet) {
    if (!sheet.rows.length) return 'empty';
    return `${WorkbookText._count(sheet.totalRows, 'row')} x ${WorkbookText._count(sheet.columns, 'column')}`;
  }

  static _coverage(sheet) {
    if (sheet.omitted) return 'not included: the text limit was reached';
    const lastShown = sheet.shownRows ? sheet.rows[sheet.shownRows - 1].number : 0;
    const cutByText = sheet.shownRows < sheet.rows.length;
    const cutByRows = sheet.totalRows > sheet.parsedRows;
    if (!cutByText && !cutByRows) return '';
    return `only rows 1-${lastShown.toLocaleString('en-US')} included`;
  }

  static _cutNote(sheets) {
    const cut = sheets.filter((sheet) => WorkbookText._coverage(sheet)).map((sheet) => `"${sheet.name}" (${WorkbookText._coverage(sheet)})`);
    if (!cut.length) return '';
    return `Not all of the workbook is here: ${cut.join('; ')}. Up to ${WorkbookText.MAX_ROWS_PER_SHEET.toLocaleString('en-US')} `
      + 'rows per sheet are read, within the text limit for documents.';
  }

  static _lastRow(ref) {
    if (!ref) return 0;
    try {
      return WorkbookText._sheetjs().utils.decode_range(ref).e.r + 1;
    } catch (_) {
      return 0;
    }
  }

  static _count(n, noun) {
    return `${Number(n).toLocaleString('en-US')} ${noun}${n === 1 ? '' : 's'}`;
  }
}

module.exports = WorkbookText;
