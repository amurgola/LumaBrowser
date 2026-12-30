class ScadRuntimeSpec {
  static ENGINE = Object.freeze({
    version: '2025.03.25',
    url: 'https://files.openscad.org/playground/OpenSCAD-2025.03.25.wasm24456-WebAssembly-web.zip',
    sha256: '0968af31b9c9b3bba68d9031de1695ccae51c32231a1aab4ef27b18c86379f3b',
    bytes: 2947329,
    archive: 'openscad-web.zip',
    module: 'openscad.js',
    wasm: 'openscad.wasm',
  });

  static FONTS = Object.freeze({
    version: '2.1.5',
    url: 'https://github.com/liberationfonts/liberation-fonts/files/7261482/liberation-fonts-ttf-2.1.5.tar.gz',
    sha256: '7191c669bf38899f73a2094ed00f7b800553364f90e2637010a69c0e268f25d0',
    bytes: 2385008,
    archive: 'liberation-fonts.tar.gz',
    folder: 'liberation-fonts-ttf-2.1.5',
    files: Object.freeze([
      'LiberationSans-Regular.ttf', 'LiberationSans-Bold.ttf', 'LiberationSans-Italic.ttf',
      'LiberationSerif-Regular.ttf', 'LiberationMono-Regular.ttf',
    ]),
  });

  static fingerprint() {
    return `${ScadRuntimeSpec.ENGINE.version}-fonts${ScadRuntimeSpec.FONTS.version}`;
  }
}

module.exports = ScadRuntimeSpec;
