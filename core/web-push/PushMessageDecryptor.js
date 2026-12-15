const crypto = require('crypto');

class PushMessageDecryptor {
  static AES128GCM = 'aes128gcm';
  static AESGCM = 'aesgcm';

  constructor({ ece = null } = {}) {
    this._ece = ece;
  }

  decrypt({ payload, headers = {}, keys }) {
    if (!payload || !payload.length) return Buffer.alloc(0);
    const params = PushMessageDecryptor._isLegacy(headers)
      ? PushMessageDecryptor._legacyParams(headers)
      : { version: PushMessageDecryptor.AES128GCM };
    return this._library().decrypt(payload, { ...params, privateKey: PushMessageDecryptor._privateKey(keys), authSecret: keys.authSecret });
  }

  static _isLegacy(headers) {
    if (headers['content-encoding']) return headers['content-encoding'] === PushMessageDecryptor.AESGCM;
    return !!headers['crypto-key'];
  }

  static _legacyParams(headers) {
    const senderKey = PushMessageDecryptor.headerParam(headers['crypto-key'], 'dh');
    const salt = PushMessageDecryptor.headerParam(headers.encryption, 'salt');
    if (!senderKey || !salt) throw new Error('The push message names no sender key or salt.');
    return { version: PushMessageDecryptor.AESGCM, dh: senderKey, salt };
  }

  static headerParam(header, name) {
    for (const part of String(header || '').split(/[;,]/)) {
      const [key, ...rest] = part.trim().split('=');
      if (key.trim() === name) return rest.join('=').trim();
    }
    return '';
  }

  static _privateKey(keys) {
    const exchange = crypto.createECDH('prime256v1');
    exchange.setPrivateKey(Buffer.from(keys.privateKey, 'base64url'));
    return exchange;
  }

  _library() {
    if (!this._ece) this._ece = require('http_ece');
    return this._ece;
  }
}

module.exports = PushMessageDecryptor;
