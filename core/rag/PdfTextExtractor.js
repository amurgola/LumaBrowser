const fs = require('fs');
const PdfDocument = require('../shared/content/PdfDocument');

class PdfTextExtractor {
  static MODULE_PATH = PdfDocument.MODULE_PATH;
  static LINE_GAP = 6;

  static async extract(filePath) {
    const { pages } = await PdfDocument.readPages(fs.readFileSync(filePath), PdfTextExtractor.joinItems);
    return pages.filter((page) => page.text);
  }

  static joinItems(items) {
    let text = '';
    let lastY = null;
    for (const item of items) {
      const y = item.transform ? item.transform[5] : null;
      if (lastY != null && y != null && Math.abs(y - lastY) > PdfTextExtractor.LINE_GAP) text += '\n';
      text += item.str || '';
      if (item.hasEOL) text += '\n';
      lastY = y;
    }
    return text.replace(/[ \t]+\n/g, '\n').trim();
  }
}

module.exports = PdfTextExtractor;
