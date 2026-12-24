'use strict';

const PendingRequests = require('./PendingRequests');

class CommitRequestBook extends PendingRequests {
  settle(p) {
    const request = this.take(p.requestId);
    if (!request) return;
    if (p.ok && p.text && String(p.text).trim()) request.resolve(String(p.text));
    else request.reject(new Error(p.message ? String(p.message) : 'LumaBrowser returned no draft.'));
  }
}

module.exports = CommitRequestBook;
