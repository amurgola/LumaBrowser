const { pathToFileURL } = require('url');
const NewTabPage = require('./newtab/NewTabPage');
const SharedUiRoute = require('./SharedUiRoute');
const TerminalPage = require('../terminal/TerminalPage');
const DownloadsPage = require('./downloads/DownloadsPage');
const FilesPage = require('../files/FilesPage');

class LumaPages {
  static SCHEME = NewTabPage.SCHEME;
  static PAGES = [NewTabPage, TerminalPage, DownloadsPage, FilesPage];

  static _sessions = new WeakSet();

  static attach(sess, fetchFile) {
    if (!sess || !sess.protocol || LumaPages._sessions.has(sess)) return;
    LumaPages._sessions.add(sess);
    try {
      if (typeof sess.protocol.registerSource === 'function') sess.protocol.registerSource(LumaPages.SCHEME, LumaPages.source());
      else sess.protocol.handle(LumaPages.SCHEME, (request) => LumaPages.serve(request.url, fetchFile));
    } catch (_) {}
  }

  static source() {
    return { routes: LumaPages.PAGES.flatMap((page) => [...page.routes(), SharedUiRoute.routeFor(page.HOST)]) };
  }

  static serve(url, fetchFile) {
    let host = null;
    try { host = new URL(url).hostname; } catch (_) {}
    const page = LumaPages.PAGES.find((candidate) => candidate.HOST === host);
    if (!page) return new Response('Not found', { status: 404 });
    const shared = SharedUiRoute.fileFor(url);
    return shared ? fetchFile(pathToFileURL(shared).href) : page.serve(url, fetchFile);
  }
}

module.exports = LumaPages;
