const fs = require('fs');
const path = require('path');

class DashboardPageHtml {
  static PAGE_FILE = 'dashboard.html';
  static SHIM_SRC = '/js/dashboard/entry.js';
  static HEAD_END = '</head>';

  constructor(dashboardUiDir) {
    this._dir = dashboardUiDir;
  }

  read() {
    let html;
    try {
      html = fs.readFileSync(path.join(this._dir, DashboardPageHtml.PAGE_FILE), 'utf8');
    } catch (_) {
      return null;
    }
    return DashboardPageHtml.withShim(html);
  }

  static withShim(html) {
    const tag = `<script type="module" src="${DashboardPageHtml.SHIM_SRC}"></script>`;
    const at = html.indexOf(DashboardPageHtml.HEAD_END);
    return at === -1 ? `${tag}\n${html}` : `${html.slice(0, at)}    ${tag}\n${html.slice(at)}`;
  }
}

module.exports = DashboardPageHtml;
