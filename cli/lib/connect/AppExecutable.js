const fs = require('fs');
const os = require('os');
const path = require('path');
const InstallRecord = require('./InstallRecord');

class AppExecutable {
  static resolve({ env = process.env, proc = process, exists = fs.existsSync, readRecord = InstallRecord.read,
    platform = process.platform, home = os.homedir() } = {}) {
    if (env.LUMA_APP_EXE && exists(env.LUMA_APP_EXE)) return env.LUMA_APP_EXE;
    const own = AppExecutable._ownBinary(env, proc, exists);
    if (own) return own;
    const installed = AppExecutable.installedCandidates({ platform, env, home }).find((candidate) => exists(candidate));
    if (installed) return installed;
    const record = readRecord();
    if (record && record.executable && exists(record.executable)) return record.executable;
    return null;
  }

  static installedCandidates({ platform = process.platform, env = process.env, home = os.homedir() } = {}) {
    if (platform === 'win32') return AppExecutable._windowsCandidates(env, home);
    if (platform === 'darwin') return ['/Applications/LumaBrowser.app', path.join(home, 'Applications', 'LumaBrowser.app')];
    return ['/opt/LumaBrowser/lumabrowser', '/usr/bin/lumabrowser', '/usr/local/bin/lumabrowser', path.join(home, '.local', 'bin', 'lumabrowser')];
  }

  static _windowsCandidates(env, home) {
    const localAppData = env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
    const programFiles = env.ProgramFiles || 'C:\\Program Files';
    return [
      path.join(localAppData, 'Programs', 'LumaBrowser', 'LumaBrowser.exe'),
      path.join(localAppData, 'Programs', 'lumabrowser', 'LumaBrowser.exe'),
      path.join(programFiles, 'LumaBrowser', 'LumaBrowser.exe'),
    ];
  }

  static _ownBinary(env, proc, exists) {
    if (!(proc.versions && proc.versions.electron)) return null;
    if (env.APPIMAGE && exists(env.APPIMAGE)) return env.APPIMAGE;
    if (proc.execPath && exists(proc.execPath)) return proc.execPath;
    return null;
  }
}

module.exports = AppExecutable;
