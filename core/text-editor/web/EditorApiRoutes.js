const express = require('express');
const ClientAbortSignal = require('../../shell/rest-gateway/ClientAbortSignal');

class EditorApiRoutes {
  static PREFIX = '/api/editor';

  static create(service) {
    const router = express.Router();
    const body = (req) => req.body || {};
    router.get('/capabilities', (req, res) => EditorApiRoutes._answer(res, () => service.capabilities()));
    router.put('/capabilities', (req, res) => EditorApiRoutes._answer(res, () => service.chooseAi(body(req))));
    router.get('/models', (req, res) => EditorApiRoutes._answer(res, () => service.models()));
    router.post('/tools/:name', (req, res) => EditorApiRoutes._answer(res, () => (
      service.runTool(req.params.name, body(req).context, { ...(body(req).args || {}), signal: ClientAbortSignal.for(res) })
    )));
    router.post('/mentions', (req, res) => EditorApiRoutes._answer(res, () => service.searchMentions(body(req).query, body(req).context)));
    router.post('/mentions/context', (req, res) => EditorApiRoutes._answer(res, () => service.mentionContext(body(req).item, body(req).context)));
    return router;
  }

  static async _answer(res, work) {
    try {
      const data = await work();
      if (!res.writableEnded && !res.destroyed) res.json({ success: true, data });
    } catch (error) {
      if (!res.writableEnded && !res.destroyed) res.status(400).json({ success: false, error: error.message });
    }
  }
}

module.exports = EditorApiRoutes;
