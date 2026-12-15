export default class RoleplayPageAssets {
  static BASE = '/llm-ui/ext/roleplay-mode/';

  static inject(doc = document) {
    RoleplayPageAssets._stylesheet(doc);
    RoleplayPageAssets._script(doc, 'rp-shared', 'shared.js', 'RP_SHARED');
    RoleplayPageAssets._script(doc, 'rp-timeline', 'timeline.js', 'RP_TIMELINE');
  }

  static shared() {
    return window.RP_SHARED || null;
  }

  static timeline() {
    return window.RP_TIMELINE || null;
  }

  static _stylesheet(doc) {
    if (doc.getElementById('rp-css')) return;
    const link = doc.createElement('link');
    link.id = 'rp-css';
    link.rel = 'stylesheet';
    link.href = RoleplayPageAssets.BASE + 'roleplay.css';
    doc.head.appendChild(link);
  }

  static _script(doc, id, file, globalName) {
    if (doc.getElementById(id) || window[globalName]) return;
    const script = doc.createElement('script');
    script.id = id;
    script.src = RoleplayPageAssets.BASE + file;
    doc.head.appendChild(script);
  }
}
