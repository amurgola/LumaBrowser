const http = require('http');
const BaseRuntimeServer = require('../../../core/shared/runtime/BaseRuntimeServer');

class TrellisServer extends BaseRuntimeServer {
  static HEALTH_REQUEST_TIMEOUT_MS = 1500;

  _logTag() { return '[models-3d]'; }
  _processNoun() { return 'trellis-server'; }
  _loadingLabel() { return '3D engine'; }

  _healthCheck() {
    return new Promise((resolve) => {
      const request = http.get({ host: '127.0.0.1', port: this.port, path: '/health', timeout: TrellisServer.HEALTH_REQUEST_TIMEOUT_MS }, (response) => {
        response.resume();
        resolve(response.statusCode >= 200 && response.statusCode < 300);
      });
      request.on('timeout', () => { request.destroy(); resolve(false); });
      request.on('error', () => resolve(false));
    });
  }
}

module.exports = TrellisServer;
