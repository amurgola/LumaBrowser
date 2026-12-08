class DelimitedText {
  static DELIMITERS = { csv: ',', tsv: '\t' };
  static LABELS = { csv: 'CSV', tsv: 'TSV' };
  static PREVIEW_CHARS = 300;

  static read(text, { kind, maxChars }) {
    const data = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/\n+$/, '');
    const rows = data ? data.split('\n') : [];
    const kept = DelimitedText._keptRows(rows, maxChars);
    const label = DelimitedText.LABELS[kind] || 'CSV';
    const columns = rows.length ? DelimitedText.splitRow(rows[0], DelimitedText.DELIMITERS[kind] || ',') : [];
    return {
      ok: true,
      text: `${DelimitedText._overview(label, rows.length, columns)}\n\n${rows.slice(0, kept).join('\n')}`.trim(),
      description: `${label} data, ${DelimitedText._count(rows.length, 'row')}`,
      cutNote: kept < rows.length
        ? `Only rows 1-${kept.toLocaleString('en-US')} of ${rows.length.toLocaleString('en-US')} are here: documents are read up to ${Number(maxChars).toLocaleString('en-US')} characters of text.`
        : '',
    };
  }

  static splitRow(row, delimiter) {
    const fields = [];
    let field = '';
    let quoted = false;
    for (let i = 0; i < row.length; i++) {
      const ch = row[i];
      if (quoted && ch === '"' && row[i + 1] === '"') { field += '"'; i++; } else if (ch === '"') quoted = !quoted;
      else if (ch === delimiter && !quoted) { fields.push(field); field = ''; } else field += ch;
    }
    fields.push(field);
    return fields.map((value) => value.trim());
  }

  static _overview(label, rowCount, columns) {
    const first = columns.filter(Boolean).join(' | ');
    const preview = first.length > DelimitedText.PREVIEW_CHARS ? `${first.slice(0, DelimitedText.PREVIEW_CHARS)}...` : first;
    return `${label} data: ${DelimitedText._count(rowCount, 'row')}, ${DelimitedText._count(columns.length, 'column')}.`
      + (preview ? ` Row 1: ${preview}` : '');
  }

  static _keptRows(rows, maxChars) {
    let used = 0;
    for (let i = 0; i < rows.length; i++) {
      used += rows[i].length + 1;
      if (used > maxChars && i > 0) return i;
    }
    return rows.length;
  }

  static _count(n, noun) {
    return `${n.toLocaleString('en-US')} ${noun}${n === 1 ? '' : 's'}`;
  }
}

module.exports = DelimitedText;
