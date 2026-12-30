const fs = require('fs');
const path = require('path');
const ScadRuntimeSpec = require('./ScadRuntimeSpec');

class ScadRuntime {
  static MODULE_PACKAGE = '{"type":"module"}';

  constructor({ paths, download, extract, fsOps = fs, spec = ScadRuntimeSpec }) {
    this._paths = paths;
    this._download = download;
    this._extract = extract;
    this._fs = fsOps;
    this._spec = spec;
    this._installing = null;
  }

  isInstalled() {
    const layout = this.layout();
    return this._fs.existsSync(this._paths.scadManifestPath(this._spec.fingerprint()))
      && [layout.modulePath, layout.wasmPath, ...layout.fontPaths].every((file) => this._fs.existsSync(file));
  }

  layout() {
    const fingerprint = this._spec.fingerprint();
    const engineDir = this._paths.scadEngineDir(fingerprint);
    const fontsDir = this._paths.scadFontsDir(fingerprint);
    return {
      modulePath: path.join(engineDir, this._spec.ENGINE.module),
      wasmPath: path.join(engineDir, this._spec.ENGINE.wasm),
      fontPaths: this._spec.FONTS.files.map((name) => path.join(fontsDir, this._spec.FONTS.folder, name)),
    };
  }

  async ensure(onStep = () => {}) {
    if (this.isInstalled()) return this.layout();
    if (!this._installing) {
      this._installing = this._install(onStep).finally(() => { this._installing = null; });
    }
    await this._installing;
    return this.layout();
  }

  async _install(onStep) {
    const fingerprint = this._spec.fingerprint();
    this._fs.mkdirSync(this._paths.downloadsDir, { recursive: true });
    onStep('Downloading the OpenSCAD engine (3 MB, first use only)');
    await this._fetchAndUnpack(this._spec.ENGINE, this._paths.scadEngineDir(fingerprint), 'the OpenSCAD engine');
    this._markAsModule(this._paths.scadEngineDir(fingerprint));
    onStep('Downloading fonts for text (2 MB, first use only)');
    await this._fetchAndUnpack(this._spec.FONTS, this._paths.scadFontsDir(fingerprint), 'the fonts');
    this._writeManifest(fingerprint);
  }

  async _fetchAndUnpack(pin, destDir, label) {
    const archivePath = path.join(this._paths.downloadsDir, pin.archive);
    this._fs.rmSync(archivePath, { force: true });
    await this._download({
      url: pin.url, destPath: archivePath, controller: new AbortController(), label,
      expectedSha256: pin.sha256, expectedSize: pin.bytes,
    });
    await this._extract(archivePath, destDir);
    this._fs.rmSync(archivePath, { force: true });
  }

  _markAsModule(engineDir) {
    this._fs.writeFileSync(path.join(engineDir, 'package.json'), ScadRuntime.MODULE_PACKAGE, 'utf8');
  }

  _writeManifest(fingerprint) {
    const manifest = { fingerprint, engine: this._spec.ENGINE.version, fonts: this._spec.FONTS.version, installedAt: new Date().toISOString() };
    this._fs.writeFileSync(this._paths.scadManifestPath(fingerprint), JSON.stringify(manifest, null, 2), 'utf8');
  }
}

module.exports = ScadRuntime;
