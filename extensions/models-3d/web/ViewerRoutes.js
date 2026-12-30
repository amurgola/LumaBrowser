const path = require('path');
const express = require('express');
const ModelFormats = require('../assets/ModelFormats');

class ViewerRoutes {
  static UI_FOLDER = path.join(__dirname, '..', 'ui');
  static NO_CACHE = {
    etag: false, lastModified: false, cacheControl: false, setHeaders: (res) => res.set('Cache-Control', 'no-store'),
  };

  static create(context) {
    return new ViewerRoutes(context)._build();
  }

  constructor(context) {
    this._api = context.extensionApi;
    this._gateway = context.gateway;
  }

  _build() {
    this._publishGateway();
    const router = express.Router();
    const store = () => this._api.store;
    router.get('/models', (req, res) => this._answer(res, () => ({ models: store().list() })));
    router.get('/models/:id', (req, res) => this._answer(res, () => this._record(req.params.id)));
    router.get('/models/:id/source', (req, res) => this._answer(res, () => ({ source: store().source(this._record(req.params.id).id) })));
    router.delete('/models/:id', (req, res) => this._answer(res, () => ({ removed: store().remove(this._record(req.params.id).id) })));
    router.get('/models/:id/file', (req, res) => this._sendFile(req, res));
    router.use(express.static(ViewerRoutes.UI_FOLDER, ViewerRoutes.NO_CACHE));
    return router;
  }

  _publishGateway() {
    if (this._gateway && this._gateway.baseUrl) this._api.gatewayInfo.baseUrl = this._gateway.baseUrl;
  }

  _record(id) {
    const record = this._api.store.get(id);
    if (!record) throw new Error('There is no saved 3D model with that id.');
    return record;
  }

  _sendFile(req, res) {
    const record = this._api.store.get(req.params.id);
    if (!record) { res.status(404).json({ success: false, error: 'There is no saved 3D model with that id.' }); return; }
    const filePath = this._api.store.filePath(record.id);
    res.set('Cache-Control', 'no-store');
    res.type(ModelFormats.mime(record.format));
    res.sendFile(path.basename(filePath), { root: path.dirname(filePath), dotfiles: 'allow' }, (error) => {
      if (error && !res.headersSent) res.status(404).end();
    });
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

module.exports = ViewerRoutes;
