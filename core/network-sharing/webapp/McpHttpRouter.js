const express = require('express');
const McpHttpService = require('./McpHttpService');
const ClientAbortSignal = require('../../shell/rest-gateway/ClientAbortSignal');

class McpHttpRouter {
  static KEY_REFUSED = 'A LumaBrowser API key is required (Settings > API & MCP): send it as a Bearer token, an x-api-key header or ?key=';

  static create(service) {
    const router = express.Router();
    router.use((req, res, next) => McpHttpRouter._requireKey(service, req, res, next));
    router.post('/', (req, res) => McpHttpRouter._post(service, req, res));
    router.all('/', (req, res) => res.set('Allow', 'POST').status(405).json({ error: 'Method not allowed' }));
    return router;
  }

  static _requireKey(service, req, res, next) {
    if (service.isAuthorized(McpHttpService.credentialOf(req), { req })) return next();
    return res.status(401).json({ error: McpHttpRouter.KEY_REFUSED });
  }

  static async _post(service, req, res) {
    const reply = await service.answer(req.body, { signal: ClientAbortSignal.for(res) });
    if (!reply) return res.status(202).end();
    return res.json(reply);
  }
}

module.exports = McpHttpRouter;
