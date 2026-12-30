const fs = require('fs');
const path = require('path');

class RelayConfigFile {
  static LOOPBACK = '127.0.0.1';
  static HOST_PORT = 47989;
  static PAIR_NAME = 'LumaBrowser';
  static SESSION_SECONDS = 30 * 24 * 60 * 60;
  static SESSION_SWEEP_SECONDS = 300;

  constructor({ folders, files = fs }) {
    this._folders = folders;
    this._files = files;
  }

  async write({ port }) {
    await this._files.promises.mkdir(path.dirname(this._folders.configFile), { recursive: true });
    const text = JSON.stringify(RelayConfigFile.contents({ port, dataFile: this._folders.dataFile, logFile: this._folders.logFile }), null, 2);
    await this._files.promises.writeFile(this._folders.configFile, text);
  }

  static contents({ port, dataFile, logFile }) {
    return {
      data_storage: { type: 'json', path: dataFile, session_expiration_check_interval: RelayConfigFile._seconds(RelayConfigFile.SESSION_SWEEP_SECONDS) },
      webrtc: { ice_servers: [], ice_server_script: null, port_range: null, nat_1to1: null, include_loopback_candidates: true },
      web_server: {
        bind_address: `${RelayConfigFile.LOOPBACK}:${port}`,
        certificate: null,
        url_path_prefix: '',
        session_cookie_secure: false,
        session_cookie_expiration: RelayConfigFile._seconds(RelayConfigFile.SESSION_SECONDS),
        first_login_create_admin: true,
        first_login_assign_global_hosts: true,
        forwarded_header: null,
      },
      moonlight: { default_http_port: RelayConfigFile.HOST_PORT, pair_device_name: RelayConfigFile.PAIR_NAME },
      log: { level_filter: 'INFO', file_path: logFile, dev_venator: false },
    };
  }

  static _seconds(count) {
    return { secs: count, nanos: 0 };
  }
}

module.exports = RelayConfigFile;
