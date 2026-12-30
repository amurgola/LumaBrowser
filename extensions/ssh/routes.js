const express = require('express');
const SshService = require('./SshService');

module.exports = function createRoutes(context) {
  const router = express.Router();
  const service = () => context.extensionApi.getService();

  const answer = (work, status = 200) => async (req, res) => {
    try {
      res.status(status).json({ success: true, ...(await work(req)) });
    } catch (error) {
      res.status(error.code === SshService.NOT_FOUND ? 404 : 400).json({ success: false, error: error.message });
    }
  };

  router.get('/connections', answer(() => ({ connections: service().rows() })));

  router.post('/connections', answer((req) => ({ connection: service().create(req.body || {}) }), 201));

  router.get('/connections/:id', answer((req) => ({ connection: service().get(req.params.id) })));

  router.put('/connections/:id', answer((req) => ({ connection: service().update(req.params.id, req.body || {}) })));

  router.delete('/connections/:id', answer((req) => ({ removed: service().remove(req.params.id) })));

  router.post('/connections/:id/connect', answer(async (req) => ({ connection: await service().connect(req.params.id) })));

  router.post('/connections/:id/disconnect', answer((req) => ({ connection: service().disconnect(req.params.id) })));

  router.post('/connections/:id/run', answer(async (req) => {
    const body = req.body || {};
    return { result: await service().run(req.params.id, body.command, { timeoutSeconds: body.timeoutSeconds }) };
  }));

  router.delete('/connections/:id/host-key', answer((req) => ({ connection: service().forgetHostKey(req.params.id) })));

  return router;
};
