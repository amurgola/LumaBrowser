class SavedPageFile {
  static TYPES = [
    { name: 'Web page, complete (.html)', extensions: ['html'], format: 'HTMLComplete' },
    { name: 'Web page, HTML only (.htm)', extensions: ['htm'], format: 'HTMLOnly' },
    { name: 'Web page, single file (.mhtml)', extensions: ['mhtml'], format: 'MHTML' },
  ];

  static DEFAULT_TYPE = SavedPageFile.TYPES[0];
  static FALLBACK_NAME = 'page';
  static MAX_NAME_BYTES = 200;
  static FORBIDDEN = /[<>:"/\\|?*\u0000-\u001f\u007f]+/g;
  static RESERVED = /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i;

  static get filters() {
    return SavedPageFile.TYPES.map(({ name, extensions }) => ({ name, extensions }));
  }

  static suggestedName(title, url) {
    const name = SavedPageFile._safe(title) || SavedPageFile._safe(SavedPageFile._hostOf(url)) || SavedPageFile.FALLBACK_NAME;
    return `${name}.${SavedPageFile.DEFAULT_TYPE.extensions[0]}`;
  }

  static resolve(chosenPath) {
    const type = SavedPageFile.TYPES.find(({ extensions }) => chosenPath.toLowerCase().endsWith(`.${extensions[0]}`));
    if (type) return { path: chosenPath, format: type.format };
    return { path: `${chosenPath}.${SavedPageFile.DEFAULT_TYPE.extensions[0]}`, format: SavedPageFile.DEFAULT_TYPE.format };
  }

  static _safe(text) {
    const flat = String(text || '').replace(SavedPageFile.FORBIDDEN, ' ').replace(/\s+/g, ' ');
    const cut = SavedPageFile._cutToBytes(flat.trim());
    const name = cut.replace(/^[. ]+|[. ]+$/g, '');
    return SavedPageFile.RESERVED.test(name) ? `_${name}` : name;
  }

  static _cutToBytes(text) {
    let bytes = 0;
    let kept = '';
    for (const character of text) {
      bytes += Buffer.byteLength(character);
      if (bytes > SavedPageFile.MAX_NAME_BYTES) break;
      kept += character;
    }
    return kept;
  }

  static _hostOf(url) {
    try { return new URL(url).hostname; } catch (_) { return ''; }
  }
}

module.exports = SavedPageFile;
