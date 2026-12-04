const express = require('express');
const ApiResponse = require('../../browser/models/ApiResponse');
const ClientAbortSignal = require('../../shell/rest-gateway/ClientAbortSignal');

class ImageApiRoutes {
  static create(service) {
    const router = express.Router();
    router.get('/models', (req, res) => ImageApiRoutes._reply(res, () => service.models()));
    router.post('/generate', (req, res) => ImageApiRoutes._reply(res, () => service.generate(req.body || {}, { signal: ClientAbortSignal.for(res) })));
    router.post('/edit', (req, res) => ImageApiRoutes._reply(res, () => service.edit(req.body || {}, { signal: ClientAbortSignal.for(res) })));
    return router;
  }

  static async _reply(res, call) {
    let reply;
    try {
      reply = await call();
    } catch (error) {
      reply = { success: false, error: error.message, status: 500 };
    }
    if (res.writableEnded || res.destroyed) return;
    if (!reply.success) {
      res.status(reply.status || 500).json(ApiResponse.error(reply.error).toJSON());
      return;
    }
    const { success, status, ...data } = reply;
    res.json(ApiResponse.success(data).toJSON());
  }
}

module.exports = ImageApiRoutes;
