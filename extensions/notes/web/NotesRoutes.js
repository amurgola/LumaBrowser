const path = require('path');
const express = require('express');

class NotesRoutes {
  static UI_FOLDER = path.join(__dirname, '..', 'ui');
  static BODY_LIMIT = '16mb';
  static NO_CACHE = {
    etag: false, lastModified: false, cacheControl: false, setHeaders: (res) => res.set('Cache-Control', 'no-store'),
  };

  static create(context) {
    return new NotesRoutes(context)._build();
  }

  constructor(context) {
    this._api = context.extensionApi;
    this._gateway = context.gateway;
  }

  _build() {
    this._publishGateway();
    const router = express.Router();
    router.use(express.json({ limit: NotesRoutes.BODY_LIMIT }));
    this._noteRoutes(router);
    router.use(express.static(NotesRoutes.UI_FOLDER, NotesRoutes.NO_CACHE));
    return router;
  }

  _noteRoutes(router) {
    const notes = this._api.notes;
    const body = (req) => req.body || {};
    router.get('/vault', (req, res) => this._answer(res, () => notes.vault()));
    router.get('/tree', (req, res) => this._answer(res, () => notes.tree()));
    router.get('/note', (req, res) => this._answer(res, () => notes.read(req.query.path)));
    router.put('/note', (req, res) => this._answer(res, () => notes.save(body(req).path, body(req).text)));
    router.post('/note', (req, res) => this._answer(res, () => notes.create(body(req))));
    router.post('/note/rename', (req, res) => this._answer(res, () => notes.rename(body(req).path, body(req).title)));
    router.post('/note/delete', (req, res) => this._answer(res, () => notes.remove(body(req).path)));
    router.post('/folder', (req, res) => this._answer(res, () => notes.createFolder(body(req))));
    router.post('/link', (req, res) => this._answer(res, () => notes.openLink(body(req).target)));
    router.get('/search', (req, res) => this._answer(res, () => notes.search(req.query.q, { titlesOnly: req.query.titles === '1' })));
    router.get('/backlinks', (req, res) => this._answer(res, () => notes.backlinks(req.query.path)));
  }

  _publishGateway() {
    if (this._gateway && this._gateway.baseUrl) this._api.gatewayInfo.baseUrl = this._gateway.baseUrl;
  }

  async _answer(res, work) {
    try {
      const data = await work();
      if (!res.writableEnded && !res.destroyed) res.json({ success: true, data });
    } catch (error) {
      if (!res.writableEnded && !res.destroyed) res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = NotesRoutes;
