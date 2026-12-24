export default class ReadmeHtmlTable {
  static MAX_SPAN = 32;

  static CELL = /<(th|td)\b([^<>]*)>((?:(?!<\/?(?:th|td|tr)\b)[\s\S])*)/gi;

  static render(body, inline) {
    const rows = ReadmeHtmlTable._rows(body);
    if (!rows.length) return '';
    const cell = (c) => ReadmeHtmlTable._cell(c, inline);
    const rowsHtml = (list) => list.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('');
    const bodyStart = rows.findIndex((r) => !r.every((c) => c.th));
    const head = rows.splice(0, bodyStart === -1 ? 1 : bodyStart);
    const thead = head.length ? `<thead>${rowsHtml(head)}</thead>` : '';
    return `<table class="ms-table">${thead}<tbody>${rowsHtml(rows)}</tbody></table>`;
  }

  static alignClass(align) {
    return align === 'center' || align === 'right' ? ` class="ms-cell-${align}"` : '';
  }

  static _rows(body) {
    return body.split(/<tr\b[^<>]*>/i).map(ReadmeHtmlTable._cells).filter((cells) => cells.length);
  }

  static _cells(rowHtml) {
    return [...rowHtml.matchAll(ReadmeHtmlTable.CELL)].map(([, tag, attrs, html]) => ({
      th: /^th$/i.test(tag),
      colspan: ReadmeHtmlTable._span(attrs, 'colspan'),
      rowspan: ReadmeHtmlTable._span(attrs, 'rowspan'),
      align: ReadmeHtmlTable._align(attrs),
      html,
    }));
  }

  static _span(attrs, name) {
    const match = new RegExp(`\\b${name}\\s*=\\s*["']?(\\d+)`, 'i').exec(attrs);
    return match ? Math.min(ReadmeHtmlTable.MAX_SPAN, Number(match[1])) : 1;
  }

  static _align(attrs) {
    const match = /(?:\balign\s*=\s*["']?|text-align\s*:\s*)(center|right)/i.exec(attrs);
    return match ? match[1].toLowerCase() : '';
  }

  static _cell(c, inline) {
    const tag = c.th ? 'th' : 'td';
    const colspan = c.colspan > 1 ? ` colspan="${c.colspan}"` : '';
    const rowspan = c.rowspan > 1 ? ` rowspan="${c.rowspan}"` : '';
    return `<${tag}${ReadmeHtmlTable.alignClass(c.align)}${colspan}${rowspan}>${inline.render(c.html)}</${tag}>`;
  }
}
