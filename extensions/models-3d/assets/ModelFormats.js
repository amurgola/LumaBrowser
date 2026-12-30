const path = require('path');

class ModelFormats {
  static FORMATS = Object.freeze({
    glb: 'model/gltf-binary',
    gltf: 'model/gltf+json',
    stl: 'model/stl',
    obj: 'model/obj',
    '3mf': 'model/3mf',
    ply: 'application/octet-stream',
    '3ds': 'application/x-3ds',
  });

  static of(name) {
    const text = String(name || '').toLowerCase();
    const extension = text.includes('.') ? path.extname(text).slice(1) : text;
    return Object.prototype.hasOwnProperty.call(ModelFormats.FORMATS, extension) ? extension : null;
  }

  static mime(format) {
    return ModelFormats.FORMATS[format] || 'application/octet-stream';
  }

  static list() {
    return Object.keys(ModelFormats.FORMATS);
  }
}

module.exports = ModelFormats;
