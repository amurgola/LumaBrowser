const fs = require('fs');
const path = require('path');
const ChatArtifacts = require('../chat/ChatArtifacts');

class PictureSource {
  static MIMES = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
  static FILE_LIMIT = 40 * 1024 * 1024;
  static NOTHING = 'generate_3d_model needs a picture: "image" (the id of a picture in this chat, art_...) or "imagePath" (a PNG, JPEG or WebP file on this computer).';

  constructor({ artifacts = () => ChatArtifacts.store(), fsOps = fs } = {}) {
    this._artifacts = artifacts;
    this._fs = fsOps;
  }

  read(args, chat = null) {
    if (args.image) return this._fromChat(String(args.image), chat);
    if (args.imagePath) return this._fromDisk(String(args.imagePath));
    throw new Error(PictureSource.NOTHING);
  }

  _fromChat(id, chat) {
    const store = this._artifacts();
    const found = store ? store.get(id) : null;
    const artifact = found && chat && chat.conversationId && found.conversationId !== chat.conversationId ? null : found;
    if (!artifact) throw new Error(`There is no picture with the id ${id} in the chat. The artifact catalog lists the pictures as art_...`);
    if (artifact.type !== 'image' || !artifact.content) throw new Error(`${id} is not a picture (it is ${artifact.type}). A 3D model is made from a picture.`);
    const mime = artifact.language || 'image/png';
    return { bytes: Buffer.from(artifact.content, 'base64'), mime, name: `${id}.${mime.split('/')[1] || 'png'}`, title: artifact.title || '' };
  }

  _fromDisk(filePath) {
    const mime = PictureSource.MIMES[path.extname(filePath).toLowerCase()];
    if (!mime) throw new Error(`${path.basename(filePath)} is not a PNG, JPEG or WebP picture.`);
    const size = this._sizeOf(filePath);
    if (size > PictureSource.FILE_LIMIT) throw new Error(`${path.basename(filePath)} is larger than ${PictureSource.FILE_LIMIT / (1024 * 1024)} MB.`);
    return { bytes: this._fs.readFileSync(filePath), mime, name: path.basename(filePath), title: path.basename(filePath, path.extname(filePath)) };
  }

  _sizeOf(filePath) {
    try {
      return this._fs.statSync(filePath).size;
    } catch (_) {
      throw new Error(`There is no file at ${filePath}.`);
    }
  }
}

module.exports = PictureSource;
