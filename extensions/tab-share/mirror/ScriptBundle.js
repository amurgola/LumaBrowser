const fs = require('fs');
const path = require('path');

class ScriptBundle {
  static DIR = __dirname;

  static SHARED = ['shared/MirrorNodeIds.js', 'shared/MirrorNodePolicy.js', 'shared/RelativePosition.js'];

  static PAGE = [
    ...ScriptBundle.SHARED,
    'page/MirrorSentState.js', 'page/MirrorSerializer.js', 'page/MirrorJournal.js', 'page/PageCapture.js', 'page/boot.js',
  ];

  static FRAME = [
    ...ScriptBundle.SHARED,
    'frame/MirrorDom.js', 'frame/MirrorScroll.js', 'frame/MirrorFrameInput.js', 'frame/MirrorFrame.js', 'frame/boot.js',
  ];

  static _built = new Map();

  static page() {
    return ScriptBundle._cached('page', ScriptBundle.PAGE);
  }

  static frame() {
    return ScriptBundle._cached('frame', ScriptBundle.FRAME);
  }

  static _cached(name, files) {
    if (!ScriptBundle._built.has(name)) ScriptBundle._built.set(name, ScriptBundle._join(files));
    return ScriptBundle._built.get(name);
  }

  static _join(files) {
    const sources = files.map((file) => fs.readFileSync(path.join(ScriptBundle.DIR, file), 'utf8'));
    return `(function () {\n'use strict';\n${sources.join('\n')}\n})();`;
  }
}

module.exports = ScriptBundle;
