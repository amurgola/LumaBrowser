const WindowsPlatformVersion = require('./WindowsPlatformVersion');

class ChromePlatform {
  static WINDOWS = { userAgentToken: 'Windows NT 10.0; Win64; x64', hintName: 'Windows' };
  static MACOS = { userAgentToken: 'Macintosh; Intel Mac OS X 10_15_7', hintName: 'macOS' };
  static LINUX = { userAgentToken: 'X11; Linux x86_64', hintName: 'Linux' };

  static forHost(platform = process.platform) {
    if (platform === 'win32') return ChromePlatform.WINDOWS;
    if (platform === 'darwin') return ChromePlatform.MACOS;
    return ChromePlatform.LINUX;
  }

  static version(platform = process.platform, systemVersion = ChromePlatform._systemVersion()) {
    if (platform === 'win32') return WindowsPlatformVersion.detect(platform);
    if (platform === 'darwin') return ChromePlatform.macVersion(systemVersion);
    return '';
  }

  static prefetchVersion(platform = process.platform) {
    return WindowsPlatformVersion.prefetch(platform);
  }

  static macVersion(systemVersion) {
    const parts = String(systemVersion || '').split('.').slice(0, 3).map((part) => parseInt(part, 10));
    if (!parts.length || parts.some((part) => !Number.isFinite(part))) return '';
    while (parts.length < 3) parts.push(0);
    return parts.join('.');
  }

  static _systemVersion() {
    return typeof process.getSystemVersion === 'function' ? process.getSystemVersion() : '';
  }
}

module.exports = ChromePlatform;
