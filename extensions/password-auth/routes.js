const express = require('express');

module.exports = function createRoutes(context) {
  const router = express.Router();
  const users = () => context.extensionApi.users;
  const reply = (res, result) => res.status(result.success ? 200 : 400).json(result);
  const ownerOnly = (req, res, next) => {
    if (req.authPrincipal && req.authPrincipal.owner !== true) return res.status(403).json({ success: false, error: 'Only the owner manages password users.' });
    return next();
  };

  router.use(ownerOnly);

  router.get('/users', (req, res) => res.json({ success: true, users: users().list() }));
  router.post('/users', (req, res) => reply(res, users().add(req.body || {})));
  router.post('/users/:id/password', (req, res) => reply(res, users().setPassword(req.params.id, (req.body || {}).password)));
  router.delete('/users/:id', (req, res) => reply(res, users().remove(req.params.id)));

  return router;
};
