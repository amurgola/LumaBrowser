export default class Stylesheet {
  static link(id, href, doc = document) {
    Stylesheet._addOnce(id, doc, () => Object.assign(doc.createElement('link'), { rel: 'stylesheet', href }));
  }

  static css(id, text, doc = document) {
    Stylesheet._addOnce(id, doc, () => Object.assign(doc.createElement('style'), { textContent: text }));
  }

  static _addOnce(id, doc, create) {
    if (!doc || doc.getElementById(id)) return;
    const element = create();
    element.id = id;
    (doc.head || doc.documentElement).appendChild(element);
  }
}
