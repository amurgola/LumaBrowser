const fsp = require('fs').promises;
const path = require('path');
const DocumentKind = require('../shared/content/DocumentKind');
const EditorFileReader = require('../llm-server/chat/workspace/EditorFileReader');

class FilePreview {
  static MAX_IMAGE_BYTES = EditorFileReader.MAX_IMAGE_BYTES;
  static TEXT_BYTES = 16 * 1024;
  static NONE = Object.freeze({ kind: 'none' });

  constructor({ fs = fsp } = {}) {
    this._fs = fs;
  }

  async read(filePath, size) {
    const mime = EditorFileReader.IMAGE_MIME[path.extname(filePath).toLowerCase()];
    if (mime) return size <= FilePreview.MAX_IMAGE_BYTES ? this._image(filePath, mime) : FilePreview.NONE;
    return this._text(filePath, size);
  }

  async _image(filePath, mime) {
    const bytes = await this._fs.readFile(filePath);
    return { kind: 'image', dataUrl: `data:${mime};base64,${bytes.toString('base64')}` };
  }

  async _text(filePath, size) {
    const head = await this._head(filePath, Math.min(size, FilePreview.TEXT_BYTES));
    if (!head.length || DocumentKind.isBinary(head)) return FilePreview.NONE;
    return { kind: 'text', text: head.toString('utf8'), cut: size > head.length };
  }

  async _head(filePath, length) {
    const handle = await this._fs.open(filePath, 'r');
    try {
      const { bytesRead, buffer } = await handle.read(Buffer.alloc(length), 0, length, 0);
      return buffer.subarray(0, bytesRead);
    } finally {
      await handle.close();
    }
  }
}

module.exports = FilePreview;
