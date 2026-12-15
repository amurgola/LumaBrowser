const crypto = require('crypto');

class GooglePushDevice {
  static REGISTER_URL = 'https://android.clients.google.com/c2dm/register3';
  static CHROME_APP = 'org.chromium.linux';
  static ENDPOINT_BASE = 'https://fcm.googleapis.com/fcm/send/';
  static PLATFORMS = { win32: 1, darwin: 2, linux: 3 };

  constructor({ gcm = null, fetchFn = (...args) => fetch(...args), chromeVersion = process.versions.chrome || '', platform = process.platform } = {}) {
    this._gcm = gcm;
    this._fetch = fetchFn;
    this._chromeVersion = chromeVersion;
    this._platform = platform;
  }

  async checkIn(known = null) {
    const device = await this._library().checkIn(this._config(known));
    return { androidId: String(device.androidId), securityToken: String(device.securityToken) };
  }

  async register(device, { origin, applicationServerKey }) {
    const registered = await this._library().default({ ...this._config(device), vapidKey: applicationServerKey, bundleId: `${origin}/` });
    return {
      appId: registered.appId,
      token: registered.token,
      endpoint: GooglePushDevice.ENDPOINT_BASE + registered.token,
      keys: GooglePushDevice.createKeys(),
    };
  }

  async unregister(device, { appId, applicationServerKey }) {
    const body = new URLSearchParams({
      app: GooglePushDevice.CHROME_APP, 'X-subtype': appId, device: device.androidId, sender: applicationServerKey, delete: 'true',
    }).toString();
    const response = await this._fetch(GooglePushDevice.REGISTER_URL, {
      method: 'POST',
      headers: { Authorization: `AidLogin ${device.androidId}:${device.securityToken}`, 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });
    const text = await response.text();
    if (!response.ok || text.includes('Error')) throw new Error(`Google refused to remove the push registration: ${String(text).trim().slice(0, 120)}`);
  }

  static createKeys() {
    const exchange = crypto.createECDH('prime256v1');
    exchange.generateKeys();
    return {
      privateKey: exchange.getPrivateKey('base64url'),
      publicKey: exchange.getPublicKey('base64url'),
      authSecret: crypto.randomBytes(16).toString('base64url'),
    };
  }

  _config(device) {
    return {
      credentials: device ? { gcm: device } : undefined,
      chromeVersion: this._chromeVersion || undefined,
      chromePlatform: GooglePushDevice.PLATFORMS[this._platform] || GooglePushDevice.PLATFORMS.linux,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    };
  }

  _library() {
    if (!this._gcm) this._gcm = require('@eneris/push-receiver/dist/gcm');
    return this._gcm;
  }
}

module.exports = GooglePushDevice;
