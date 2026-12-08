class PdfDocument {
  static MODULE_PATH = 'pdfjs-dist/legacy/build/pdf.mjs';
  static _module = null;

  static async readPages(data, joinItems, { maxChars = Infinity, load = PdfDocument.load } = {}) {
    const pdfjs = await load();
    const doc = await pdfjs.getDocument(PdfDocument._documentOptions(data)).promise;
    try {
      return { pageCount: doc.numPages, pages: await PdfDocument._pageTexts(doc, joinItems, maxChars) };
    } finally {
      await PdfDocument._release(doc);
    }
  }

  static async load() {
    if (!PdfDocument._module) {
      try {
        PdfDocument._module = require(PdfDocument.MODULE_PATH);
      } catch (_) {
        PdfDocument._module = await import(PdfDocument.MODULE_PATH);
      }
    }
    return PdfDocument._module;
  }

  static _documentOptions(data) {
    return { data: new Uint8Array(data), disableFontFace: true, useSystemFonts: true, isEvalSupported: false, verbosity: 0 };
  }

  static async _pageTexts(doc, joinItems, maxChars) {
    const pages = [];
    let chars = 0;
    for (let number = 1; number <= doc.numPages && chars < maxChars; number++) {
      const page = await doc.getPage(number);
      const content = await page.getTextContent();
      const text = joinItems(content.items);
      pages.push({ page: number, text });
      chars += text.length;
      try { page.cleanup(); } catch (_) {}
    }
    return pages;
  }

  static async _release(doc) {
    try { await doc.cleanup(); } catch (_) {}
    try { await doc.destroy(); } catch (_) {}
  }
}

module.exports = PdfDocument;
