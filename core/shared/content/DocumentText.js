const DelimitedText = require('./DelimitedText');
const DocumentKind = require('./DocumentKind');
const PdfText = require('./PdfText');
const ResponseCharset = require('../../llm-server/chat/safe-fetch/ResponseCharset');
const WorkbookText = require('./WorkbookText');

class DocumentText {
  static MAX_BYTES = 32 * 1024 * 1024;
  static MAX_CHARS = 1000000;

  static LABELS = { pdf: 'PDF', xlsx: 'Excel workbook', xls: 'Excel workbook', csv: 'CSV file', tsv: 'TSV file' };

  static PROBLEMS = {
    encrypted: (label) => `is a password-protected ${label}, so its contents cannot be read`,
    scanned: () => 'is a scanned PDF: its pages are images with no text layer, so there is no text to read',
    corrupt: (label, detail) => `could not be opened as ${DocumentText._withArticle(label)}: the file is damaged or is not really `
      + `${DocumentText._withArticle(label)}${detail ? ` (${detail})` : ''}`,
    'too-large': (label, detail) => `is too large to read here (${detail})`,
  };

  static async read(source) {
    const label = DocumentText.LABELS[source.kind] || 'document';
    const result = await DocumentText._extract(source);
    if (result.ok) return result;
    return { ok: false, problem: result.problem, message: DocumentText.PROBLEMS[result.problem](label, result.detail) };
  }

  static async _extract({ kind, bytes, contentType = '', name = '', truncated = false }) {
    if (DocumentKind.isDelimited(kind)) return DocumentText._delimited(kind, bytes, contentType, truncated);
    if (truncated || bytes.length > DocumentText.MAX_BYTES) {
      return { ok: false, problem: 'too-large', detail: `over the ${DocumentText._megabytes(DocumentText.MAX_BYTES)} MB limit` };
    }
    if (kind === DocumentKind.PDF) return PdfText.read(bytes, { maxChars: DocumentText.MAX_CHARS });
    return WorkbookText.read(bytes, { kind, maxChars: DocumentText.MAX_CHARS, name });
  }

  static _delimited(kind, bytes, contentType, truncated) {
    const read = DelimitedText.read(DocumentText._decode(bytes, contentType), { kind, maxChars: DocumentText.MAX_CHARS });
    if (!truncated || read.cutNote) return read;
    return { ...read, cutNote: `The file is larger than the ${DocumentText._megabytes(DocumentText.MAX_BYTES)} MB download limit, so its last rows are missing.` };
  }

  static _decode(bytes, contentType) {
    if (bytes[0] === 0xff && bytes[1] === 0xfe) return bytes.subarray(2).toString('utf16le');
    return bytes.toString(ResponseCharset.encodingFor(contentType));
  }

  static _withArticle(label) {
    return `${/^[AEIOU]/.test(label) ? 'an' : 'a'} ${label}`;
  }

  static _megabytes(bytes) {
    return Math.round(bytes / (1024 * 1024));
  }
}

module.exports = DocumentText;
