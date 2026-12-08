class DocumentKind {
  static PDF = 'pdf';
  static XLSX = 'xlsx';
  static XLS = 'xls';
  static CSV = 'csv';
  static TSV = 'tsv';

  static TYPES = {
    'application/pdf': 'pdf',
    'application/x-pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'application/vnd.ms-excel.sheet.macroenabled.12': 'xlsx',
    'application/vnd.ms-excel': 'xls',
    'application/msexcel': 'xls',
    'application/x-msexcel': 'xls',
    'application/x-excel': 'xls',
    'text/csv': 'csv',
    'application/csv': 'csv',
    'text/tab-separated-values': 'tsv',
    'text/tsv': 'tsv',
  };

  static EXTENSIONS = { pdf: 'pdf', xlsx: 'xlsx', xlsm: 'xlsx', xls: 'xls', csv: 'csv', tsv: 'tsv' };

  static GENERIC_TYPES = new Set(['', 'application/octet-stream', 'binary/octet-stream', 'application/download', 'text/plain']);

  static EXTENSION = /\.([a-z0-9]{2,5})(?:[?#].*)?$/i;
  static PDF_MAGIC = Buffer.from('%PDF-');
  static PDF_MAGIC_WINDOW = 1024;
  static ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
  static WORKBOOK_PART = Buffer.from('xl/workbook.');
  static OLE_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  static OLE_WORKBOOK_STREAMS = ['Workbook', 'Book', 'EncryptedPackage'].map((name) => Buffer.from(name, 'utf16le'));
  static BINARY_SNIFF_BYTES = 8000;

  static of({ contentType = '', filename = '', url = '', bytes = null } = {}) {
    const labels = { type: DocumentKind._typeKind(contentType), extension: DocumentKind._extensionKind(filename, url) };
    if (bytes) return DocumentKind._fromContent(bytes, labels, contentType);
    return labels.type || (DocumentKind.GENERIC_TYPES.has(DocumentKind._baseType(contentType)) ? labels.extension : null);
  }

  static isDelimited(kind) {
    return kind === DocumentKind.CSV || kind === DocumentKind.TSV;
  }

  static isBinary(bytes) {
    if (!bytes || !bytes.length) return false;
    if ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff)) return false;
    return bytes.subarray(0, DocumentKind.BINARY_SNIFF_BYTES).includes(0);
  }

  static _fromContent(bytes, labels, contentType) {
    if (DocumentKind._looksLikeHtml(bytes)) return null;
    const sniffed = DocumentKind._sniffed(bytes, labels);
    if (sniffed) return sniffed;
    if (DocumentKind.isBinary(bytes) || /html/i.test(contentType)) return null;
    return [labels.extension, labels.type].find((kind) => DocumentKind.isDelimited(kind)) || null;
  }

  static _sniffed(bytes, labels) {
    if (bytes.subarray(0, DocumentKind.PDF_MAGIC_WINDOW).includes(DocumentKind.PDF_MAGIC)) return DocumentKind.PDF;
    if (DocumentKind._startsWith(bytes, DocumentKind.ZIP_MAGIC) && bytes.includes(DocumentKind.WORKBOOK_PART)) return DocumentKind.XLSX;
    if (DocumentKind._startsWith(bytes, DocumentKind.OLE_MAGIC) && DocumentKind._isOleWorkbook(bytes, labels)) return DocumentKind.XLS;
    return null;
  }

  static _isOleWorkbook(bytes, labels) {
    const labelled = [labels.type, labels.extension].some((kind) => kind === DocumentKind.XLS || kind === DocumentKind.XLSX);
    return labelled || DocumentKind.OLE_WORKBOOK_STREAMS.some((name) => bytes.includes(name));
  }

  static _looksLikeHtml(bytes) {
    return /^\s*<(!doctype html|html[\s>])/i.test(bytes.subarray(0, 512).toString('latin1'));
  }

  static _startsWith(bytes, magic) {
    return bytes.length >= magic.length && bytes.subarray(0, magic.length).equals(magic);
  }

  static _typeKind(contentType) {
    return DocumentKind.TYPES[DocumentKind._baseType(contentType)] || null;
  }

  static _baseType(contentType) {
    return String(contentType || '').split(';')[0].trim().toLowerCase();
  }

  static _extensionKind(filename, url) {
    for (const candidate of [filename, DocumentKind._path(url)]) {
      const match = DocumentKind.EXTENSION.exec(String(candidate || ''));
      if (match) return DocumentKind.EXTENSIONS[match[1].toLowerCase()] || null;
    }
    return null;
  }

  static _path(url) {
    try { return new URL(url).pathname; } catch (_) { return String(url || ''); }
  }
}

module.exports = DocumentKind;
