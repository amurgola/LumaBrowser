const EventEmitter = require('events');

class GooglePushConnection extends EventEmitter {
  static MESSAGE_EVENT = 'message';
  static PLACEHOLDER = 'none';
  static NEVER_EXPIRES_MS = 100 * 365 * 24 * 60 * 60 * 1000;

  constructor({ library = null, chromeVersion = process.versions.chrome || '', now = () => Date.now() } = {}) {
    super();
    this._library = library;
    this._chromeVersion = chromeVersion;
    this._now = now;
    this._receiver = null;
  }

  isOpen() {
    return !!this._receiver;
  }

  async open(device, receivedIds = []) {
    if (this._receiver) return;
    const library = this._loadLibrary();
    GooglePushConnection._handOverStanzas(library);
    const receiver = new library.PushReceiver(this._receiverConfig(device, receivedIds));
    this._receiver = receiver;
    receiver.on('ON_MESSAGE_RECEIVED', ({ message }) => this._onStanza(message));
    receiver.on('ON_DISCONNECT', () => GooglePushConnection._silenceReady(receiver));
    GooglePushConnection._silenceReady(receiver);
    await receiver.connect();
  }

  close() {
    if (!this._receiver) return;
    try { this._receiver.destroy(); } catch (_) {}
    this._receiver = null;
  }

  _onStanza(stanza) {
    const headers = GooglePushConnection.headersOf(stanza);
    if (!headers.subtype) return;
    this.emit(GooglePushConnection.MESSAGE_EVENT, {
      appId: headers.subtype,
      headers,
      payload: stanza.rawData ? Buffer.from(stanza.rawData) : Buffer.alloc(0),
      persistentId: stanza.persistentId || '',
    });
  }

  static headersOf(stanza) {
    const headers = {};
    for (const item of (stanza && stanza.appData) || []) headers[String(item.key).toLowerCase()] = String(item.value);
    return headers;
  }

  _receiverConfig(device, receivedIds) {
    const none = GooglePushConnection.PLACEHOLDER;
    const config = { bundleId: none, projectId: none, vapidKey: '' };
    return {
      firebase: { projectId: none, apiKey: none, appId: none },
      bundleId: config.bundleId,
      vapidKey: config.vapidKey,
      chromeVersion: this._chromeVersion || undefined,
      persistentIds: receivedIds.slice(),
      credentials: {
        gcm: { androidId: device.androidId, securityToken: device.securityToken, token: none, appId: none },
        keys: { privateKey: none, publicKey: none, authSecret: none },
        fcm: { token: none, installation: { token: none, refreshToken: none, fid: none, createdAt: this._now(), expiresIn: GooglePushConnection.NEVER_EXPIRES_MS } },
        config,
      },
    };
  }

  static _handOverStanzas(library) {
    library.decryptModule.default = (stanza) => stanza;
  }

  static _silenceReady(receiver) {
    try { receiver.whenReady.catch(() => {}); } catch (_) {}
  }

  _loadLibrary() {
    if (!this._library) {
      this._library = {
        PushReceiver: require('@eneris/push-receiver/dist/client').PushReceiver,
        decryptModule: require('@eneris/push-receiver/dist/utils/decrypt'),
      };
    }
    return this._library;
  }
}

module.exports = GooglePushConnection;
