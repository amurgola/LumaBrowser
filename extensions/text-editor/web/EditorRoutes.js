const path = require('path');
const express = require('express');

class EditorRoutes {
  static UI_FOLDER = path.join(__dirname, '..', 'ui');
  static BODY_LIMIT = '32mb';
  static NO_CACHE = {
    etag: false, lastModified: false, cacheControl: false, setHeaders: (res) => res.set('Cache-Control', 'no-store'),
  };

  static create(context) {
    return new EditorRoutes(context)._build();
  }

  constructor(context) {
    this._api = context.extensionApi;
    this._gateway = context.gateway;
  }

  _build() {
    this._publishGateway();
    const router = express.Router();
    router.use(express.json({ limit: EditorRoutes.BODY_LIMIT }));
    this._documentRoutes(router);
    router.use(express.static(EditorRoutes.UI_FOLDER, EditorRoutes.NO_CACHE));
    return router;
  }

  _documentRoutes(router) {
    const documents = () => this._need(this._api.documents);
    const writing = () => this._need(this._api.writing);
    const body = (req) => req.body || {};
    router.get('/documents', (req, res) => this._answer(res, () => documents().list()));
    router.post('/documents', (req, res) => this._answer(res, () => documents().create(body(req))));
    router.get('/documents/:id', (req, res) => this._answer(res, () => documents().open(req.params.id)));
    router.put('/documents/:id', (req, res) => this._answer(res, () => documents().save(req.params.id, body(req))));
    router.delete('/documents/:id', (req, res) => this._answer(res, () => documents().remove(req.params.id)));
    router.post('/documents/:id/title', (req, res) => this._answer(res, () => documents().rename(req.params.id, body(req).title)));
    router.post('/documents/:id/kind', (req, res) => this._answer(res, () => documents().chooseKind(req.params.id, body(req).kind)));
    router.get('/documents/:id/context', (req, res) => this._answer(res, () => writing().overview(req.params.id)));
    router.put('/documents/:id/entities/:entityId', (req, res) => this._answer(res, () => writing().saveBiography(req.params.id, req.params.entityId, body(req).biography)));
  }

  _need(service) {
    if (!service) throw new Error('Documents need the app database, which this host does not give the editor.');
    return service;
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

module.exports = EditorRoutes;
