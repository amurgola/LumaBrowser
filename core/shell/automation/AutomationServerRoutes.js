const express = require('express');

class AutomationServerRoutes {
  static create(context, extensionId) {
    const router = express.Router();
    const api = context.extensionApi;
    if (!api) {
      router.use((_req, res) => res.status(503).json({ success: false, error: `${extensionId} not activated` }));
      return router;
    }
    router.get('/status', async (_req, res) => res.json({ success: true, ...api.status() }));
    router.post('/start', async (_req, res) => AutomationServerRoutes._answer(res, await api.start()));
    router.post('/stop', async (_req, res) => AutomationServerRoutes._answer(res, await api.stop()));
    router.get('/settings', async (_req, res) => res.json({ success: true, settings: api.getSettings() }));
    router.post('/settings', async (req, res) => res.json({ success: true, settings: api.setSettings(req.body || {}) }));
    return router;
  }

  static _answer(res, result) {
    res.status(result.success ? 200 : 500).json(result);
  }
}

module.exports = AutomationServerRoutes;
