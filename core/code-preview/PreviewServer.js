const express = require('express');

class PreviewServer {
  static HOST = '127.0.0.1';

  constructor(root, { createApp = express } = {}) {
    this._root = root;
    this._createApp = createApp;
    this._server = null;
    this.origin = '';
  }

  get root() {
    return this._root;
  }

  start() {
    if (this._server) return Promise.resolve(this.origin);
    const app = this._createApp();
    app.use(express.static(this._root, PreviewServer._staticOptions()));
    return new Promise((resolve, reject) => {
      const server = app.listen(0, PreviewServer.HOST, () => {
        this._server = server;
        this.origin = `http://${PreviewServer.HOST}:${server.address().port}`;
        resolve(this.origin);
      });
      server.once('error', reject);
    });
  }

  stop() {
    if (!this._server) return;
    this._server.close();
    if (typeof this._server.closeAllConnections === 'function') this._server.closeAllConnections();
    this._server = null;
    this.origin = '';
  }

  static _staticOptions() {
    return {
      index: 'index.html',
      dotfiles: 'ignore',
      etag: false,
      lastModified: false,
      cacheControl: false,
      setHeaders: (response) => response.setHeader('Cache-Control', 'no-store'),
    };
  }
}

module.exports = PreviewServer;
