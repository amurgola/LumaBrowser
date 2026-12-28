const fs = require('fs');
const os = require('os');
const path = require('path');

class LinuxAutostart {
  static ENTRY_NAME = 'lumabrowser.desktop';
  static DEV_ENTRY_NAME = 'lumabrowser-dev.desktop';
  static PLAIN_ARGUMENT = /^[A-Za-z0-9_\-.,:/=@+]+$/;

  constructor({ app, env = process.env, execPath = process.execPath, homeDir = os.homedir() }) {
    this._app = app;
    this._env = env;
    this._execPath = execPath;
    this._homeDir = homeDir;
  }

  getLoginItemSettings() {
    return { openAtLogin: this._isRegistered() };
  }

  setLoginItemSettings({ openAtLogin, args = [] }) {
    if (openAtLogin) this._write(args);
    else this._remove();
  }

  entryPath() {
    const configDir = this._env.XDG_CONFIG_HOME || path.join(this._homeDir, '.config');
    return path.join(configDir, 'autostart', this._app.isPackaged ? LinuxAutostart.ENTRY_NAME : LinuxAutostart.DEV_ENTRY_NAME);
  }

  static quote(argument) {
    const text = String(argument);
    if (LinuxAutostart.PLAIN_ARGUMENT.test(text)) return text;
    const quoted = `"${text.replace(/(["`$\\])/g, '\\$1')}"`;
    return quoted.replace(/\\/g, '\\\\').replace(/%/g, '%%');
  }

  _isRegistered() {
    try {
      return !/^Hidden\s*=\s*true\s*$/m.test(fs.readFileSync(this.entryPath(), 'utf8'));
    } catch (_) {
      return false;
    }
  }

  _write(args) {
    const entryPath = this.entryPath();
    fs.mkdirSync(path.dirname(entryPath), { recursive: true });
    fs.writeFileSync(entryPath, this._entry(args));
  }

  _remove() {
    fs.rmSync(this.entryPath(), { force: true });
  }

  _entry(args) {
    return [
      '[Desktop Entry]',
      'Type=Application',
      `Name=${this._app.getName()}`,
      `Exec=${this._command(args).map(LinuxAutostart.quote).join(' ')}`,
      'Terminal=false',
      'X-GNOME-Autostart-enabled=true',
      '',
    ].join('\n');
  }

  _command(args) {
    if (!this._app.isPackaged) return [this._execPath, this._app.getAppPath(), ...args];
    return [this._env.APPIMAGE || this._execPath, ...args];
  }
}

module.exports = LinuxAutostart;
