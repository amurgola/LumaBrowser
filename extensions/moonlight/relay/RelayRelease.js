class RelayRelease {
  static VERSION = '3.1.1';
  static PROJECT_URL = 'https://github.com/MrCreativ3001/moonlight-web-stream';
  static DOWNLOAD_BASE = `${RelayRelease.PROJECT_URL}/releases/download/v${RelayRelease.VERSION}`;

  static ARCHIVES = Object.freeze({
    'linux-x64': { file: 'moonlight-web-x86_64-unknown-linux-musl.tar.gz', sha256: '55d170c16124aeb80504ed73322c137db75be4e86024506f6dee86098e442f40' },
    'linux-arm64': { file: 'moonlight-web-aarch64-unknown-linux-musl.tar.gz', sha256: '80ff7665ebc80ddae7ded31b348fd7b675d8b5ae2f4dcaacad42abd84909a7e1' },
    'darwin-x64': { file: 'moonlight-web-x86_64-apple-darwin.tar.gz', sha256: '052094e6940ab6c49a86566a7e93ee47244f70b5f08bd5484dbfb8835236aa2a' },
    'darwin-arm64': { file: 'moonlight-web-aarch64-apple-darwin.tar.gz', sha256: 'ce54aca3e4d8746facfca7599704a1a05b3931916c325000fba464c093b36744' },
    'win32-x64': { file: 'moonlight-web-x86_64-pc-windows-gnu.zip', sha256: '12cfba6017092bae179c90f2e6dd41c4509d0ee2a05af378bb7579a0b6f16a29' },
  });

  static PACKAGE_FOLDER = 'package';

  static archiveFor(platform, arch) {
    const archive = RelayRelease.ARCHIVES[`${platform}-${arch}`];
    return archive ? { ...archive, url: `${RelayRelease.DOWNLOAD_BASE}/${archive.file}` } : null;
  }

  static programName(platform) {
    return platform === 'win32' ? 'web-server.exe' : 'web-server';
  }
}

module.exports = RelayRelease;
