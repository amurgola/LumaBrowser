const express = require('express');
const ProjectFolders = require('./project/ProjectFolders');

module.exports = function createRoutes(context) {
  const router = express.Router();
  const bridge = context.extensionApi && context.extensionApi.terminalBridge;

  if (bridge && bridge.available && context.gateway && typeof context.gateway.registerUpgrade === 'function') {
    context.gateway.registerUpgrade('/terminal', (req, socket, head) => bridge.handleUpgrade(req, socket, head));
  }

  router.get('/terminal/info', (req, res) => {
    res.json({
      success: true,
      available: !!(bridge && bridge.available),
      sessions: bridge && bridge.stats ? bridge.stats().sessions : 0,
    });
  });

  const projects = new ProjectFolders();
  const answer = (res, work) => {
    try { res.json({ success: true, ...work() }); } catch (err) { res.status(400).json({ success: false, error: err.message }); }
  };
  router.get('/projects/home', (req, res) => answer(res, () => ({ dir: projects.defaultParentDir() })));
  router.post('/projects/open', (req, res) => answer(res, () => projects.open(req.body && req.body.path)));
  router.post('/projects', (req, res) => answer(res, () => projects.create(req.body || {})));

  return router;
};
