'use strict';

const crypto = require('crypto');

class PendingRequests {
  constructor(newId = () => crypto.randomUUID()) {
    this._newId = newId;
    this._pending = new Map();
  }

  open(send) {
    return new Promise((resolve, reject) => {
      const requestId = this._newId();
      this._pending.set(requestId, { resolve, reject });
      if (send(requestId)) return;
      this._pending.delete(requestId);
      reject(new Error('Could not reach LumaBrowser.'));
    });
  }

  take(requestId) {
    const request = requestId ? this._pending.get(requestId) : null;
    if (!request) return null;
    this._pending.delete(requestId);
    return request;
  }

  failAll(reason) {
    const pending = [...this._pending.values()];
    this._pending.clear();
    for (const p of pending) p.reject(new Error(reason));
  }
}

module.exports = PendingRequests;
