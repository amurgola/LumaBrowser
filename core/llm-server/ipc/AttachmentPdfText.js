const fs = require('fs');
const PdfDocument = require('../../shared/content/PdfDocument');

class AttachmentPdfText {
  static MODULE_PATH = PdfDocument.MODULE_PATH;

  static async extract(filePath, { load = PdfDocument.load } = {}) {
    const { pages } = await PdfDocument.readPages(fs.readFileSync(filePath), AttachmentPdfText.pageText, { load });
    return AttachmentPdfText.joinPages(pages.map((page) => page.text));
  }

  static pageText(items) {
    return (items || []).map((it) => (it && it.str) || '').join(' ').replace(/\s+/g, ' ').trim();
  }

  static joinPages(pageTexts) {
    return pageTexts.filter(Boolean).join('\n\n');
  }
}

module.exports = AttachmentPdfText;
