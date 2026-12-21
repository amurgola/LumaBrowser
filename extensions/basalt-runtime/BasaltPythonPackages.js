const fs = require('fs');

const CoreRequire = require('./CoreRequire');

const RuntimeInstallError = CoreRequire.load('shared/runtime/install/RuntimeInstallError');

class BasaltPythonPackages {
  static DEPENDENCY_LIST = /^\[project\][\s\S]*?^dependencies\s*=\s*\[([\s\S]*?)^\s*\]/m;
  static QUOTED = /"([^"]+)"/;

  constructor({ layout, readText = (file) => fs.readFileSync(file, 'utf8'), exists = fs.existsSync }) {
    this._layout = layout;
    this._readText = readText;
    this._exists = exists;
  }

  pipArguments() {
    if (this._exists(this._layout.requirementsPath)) return ['-r', this._layout.requirementsPath];
    if (this._exists(this._layout.pyprojectPath)) return this._pinnedPackages();
    throw new RuntimeInstallError('This Basalt archive lists no Python packages: it has neither requirements.txt nor pyproject.toml.', 'NO_PYTHON_PACKAGES');
  }

  _pinnedPackages() {
    const packages = BasaltPythonPackages.dependenciesOf(this._readText(this._layout.pyprojectPath));
    if (packages.length > 0) return packages;
    throw new RuntimeInstallError('This Basalt archive\'s pyproject.toml lists no dependencies for its server.', 'NO_PYTHON_PACKAGES');
  }

  static dependenciesOf(pyprojectText) {
    const list = String(pyprojectText || '').match(BasaltPythonPackages.DEPENDENCY_LIST);
    if (!list) return [];
    return list[1].split('\n')
      .map((line) => line.match(BasaltPythonPackages.QUOTED))
      .filter(Boolean)
      .map((quoted) => quoted[1]);
  }
}

module.exports = BasaltPythonPackages;
