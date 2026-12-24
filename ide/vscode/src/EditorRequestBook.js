'use strict';

const crypto = require('crypto');
const PendingRequests = require('./PendingRequests');

class EditorRequestBook extends PendingRequests {
  static ID_PREFIX = 'ide-';

  constructor() {
    super(() => EditorRequestBook.ID_PREFIX + crypto.randomUUID());
  }

  static owns(requestId) {
    return typeof requestId === 'string' && requestId.startsWith(EditorRequestBook.ID_PREFIX);
  }

  settle(p) {
    const request = this.take(p.requestId);
    if (request) request.resolve(p.body && typeof p.body === 'object' ? p.body : null);
  }

  drop(requestId) {
    const request = this.take(requestId);
    if (request) request.resolve(null);
  }
}

module.exports = EditorRequestBook;
