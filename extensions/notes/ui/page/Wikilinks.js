const LINK = /\[\[([^[\]|\n]+?)(?:\|([^[\]\n]*))?\]\]/g;
const CODE = /(<pre>[\s\S]*?<\/pre>|<code>[\s\S]*?<\/code>)/;
const LOOK_BACK = 200;
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

export default class Wikilinks {
  static openAt(text, caret) {
    const before = text.slice(Math.max(0, caret - LOOK_BACK), caret);
    const opening = before.lastIndexOf('[[');
    if (opening === -1) return null;
    const query = before.slice(opening + 2);
    if (/[[\]|\n]/.test(query)) return null;
    return { start: caret - before.length + opening, query };
  }

  static key(target) {
    return String(target).split('#')[0].trim().replace(/\.md$/i, '').replace(/^\/+/, '').toLowerCase();
  }

  static render(html, known) {
    return html.split(CODE).map((part, index) => (index % 2 ? part : part.replace(LINK, (whole, target, shown) => {
      const name = target.trim();
      const missing = known(Wikilinks.key(Wikilinks._unescape(name))) ? '' : ' is-missing';
      return `<a class="nt-link${missing}" data-note="${name}">${(shown || '').trim() || name}</a>`;
    }))).join('');
  }

  static _unescape(escaped) {
    return escaped.replace(/&(amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity]);
  }
}
