import Stylesheet from '../../../core/llm-server/ui/js/dom/Stylesheet.js';

export default class RoleplayPageAssets {
  static BASE = '/llm-ui/ext/roleplay-mode/';

  static inject(doc = document) {
    Stylesheet.link('rp-css', RoleplayPageAssets.BASE + 'roleplay.css', doc);
    RoleplayPageAssets._script(doc, 'rp-shared', 'shared.js', 'RP_SHARED');
    RoleplayPageAssets._script(doc, 'rp-timeline', 'timeline.js', 'RP_TIMELINE');
  }

  static shared() {
    return window.RP_SHARED || null;
  }

  static timeline() {
    return window.RP_TIMELINE || null;
  }

  static _script(doc, id, file, globalName) {
    if (doc.getElementById(id) || window[globalName]) return;
    const script = doc.createElement('script');
    script.id = id;
    script.src = RoleplayPageAssets.BASE + file;
    doc.head.appendChild(script);
  }
}
