const express = require('express');
const SharingAuth = require('../host/routes/SharingAuth');
const DashboardPageHtml = require('./DashboardPageHtml');

class DashboardPageRouter {
  static PAGE_PREFIX = '/dashboard-ui';
  static WIDGET_PREFIX = '/llm-ui/ext';
  static FLAG = 'shareDashboard';
  static NOT_SHARED = 'The Dashboard is not shared with this device. Ask the host to turn on Dashboard for you.';
  static UNAVAILABLE = 'The Dashboard is not available on this host.';

  constructor(hostService, { dashboardUiDir, gridstackDir }) {
    this._service = hostService;
    this._dirs = { dashboardUiDir, gridstackDir };
    this._page = new DashboardPageHtml(dashboardUiDir);
    this._auth = new SharingAuth(hostService);
  }

  mount(app) {
    app.use(DashboardPageRouter.PAGE_PREFIX, this._guards(), this._pageRouter());
    app.use(DashboardPageRouter.WIDGET_PREFIX, this._guards(), (req, res) => this._widget(req, res));
  }

  _guards() {
    return [
      this._auth.requireBrowserCredential({ as: 'text' }),
      this._auth.requireShareFlag(DashboardPageRouter.FLAG, DashboardPageRouter.NOT_SHARED, { as: 'text' }),
      (req, res, next) => (this._service.getDashboardBackend() ? next() : res.status(503).send(DashboardPageRouter.UNAVAILABLE)),
    ];
  }

  _pageRouter() {
    const router = express.Router();
    router.get(['/', '/dashboard.html'], (req, res) => this._sendPage(req, res));
    router.use('/lib/gridstack', express.static(this._dirs.gridstackDir, DashboardPageRouter._staticOptions()));
    router.use(express.static(this._dirs.dashboardUiDir, { ...DashboardPageRouter._staticOptions(), index: false }));
    router.use((req, res) => res.status(404).end());
    return router;
  }

  _sendPage(req, res) {
    if (req.originalUrl.split('?')[0] === DashboardPageRouter.PAGE_PREFIX) return res.redirect(`${DashboardPageRouter.PAGE_PREFIX}/`);
    const html = this._page.read();
    if (html == null) return res.status(404).send(DashboardPageRouter.UNAVAILABLE);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(html);
  }

  _widget(req, res) {
    let rel;
    try {
      rel = decodeURIComponent(req.path);
    } catch (_) {
      return res.status(400).end();
    }
    const target = this._service.getDashboardBackend().resolveWidgetAsset(rel);
    if (target.status) return res.status(target.status).end();
    return res.sendFile(target.file, { root: target.dir, headers: { 'Cache-Control': 'no-store' } }, (err) => {
      if (err && !res.headersSent) res.status(err.status || 404).end();
    });
  }

  static _staticOptions() {
    return { setHeaders: (res) => res.setHeader('Cache-Control', 'no-store') };
  }
}

module.exports = DashboardPageRouter;
