const PdfDocument = require('./PdfDocument');
const PdfParagraphs = require('./PdfParagraphs');

class PdfText {
  static SCANNED_CHARS_PER_PAGE = 20;

  static async read(bytes, { maxChars, load } = {}) {
    let read;
    try {
      read = await PdfDocument.readPages(bytes, PdfParagraphs.join, { maxChars, ...(load ? { load } : null) });
    } catch (err) {
      return PdfText._openFailure(err);
    }
    if (PdfText._isScanned(read.pages)) return { ok: false, problem: 'scanned', detail: `${read.pageCount} pages` };
    return { ok: true, text: PdfText._text(read.pages), description: PdfText._description(read.pageCount), cutNote: PdfText._cutNote(read, maxChars) };
  }

  static _openFailure(err) {
    const name = err && err.name;
    if (name === 'PasswordException') return { ok: false, problem: 'encrypted', detail: '' };
    return { ok: false, problem: 'corrupt', detail: String((err && err.message) || err || 'unknown error') };
  }

  static _isScanned(pages) {
    const visible = pages.reduce((sum, page) => sum + page.text.replace(/\s/g, '').length, 0);
    return visible < Math.max(1, pages.length) * PdfText.SCANNED_CHARS_PER_PAGE;
  }

  static _text(pages) {
    return pages.filter((page) => page.text).map((page) => `[Page ${page.page}]\n\n${page.text}`).join('\n\n');
  }

  static _description(pageCount) {
    return `PDF document, ${pageCount} page${pageCount === 1 ? '' : 's'}`;
  }

  static _cutNote({ pageCount, pages }, maxChars) {
    if (pages.length >= pageCount) return '';
    return `Only pages 1-${pages.length} of ${pageCount} were read: documents are read up to `
      + `${Number(maxChars).toLocaleString('en-US')} characters of text.`;
  }
}

module.exports = PdfText;
