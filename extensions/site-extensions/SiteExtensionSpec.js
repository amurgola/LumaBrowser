const vm = require('vm');
const SiteMatch = require('./SiteMatch');

class SiteExtensionSpec {
  static NAME_CHARS = 80;
  static DESCRIPTION_CHARS = 400;
  static CODE_CHARS = 200000;

  static normalize(input = {}) {
    const name = SiteExtensionSpec._name(input.name);
    const site = SiteExtensionSpec._site(input.site);
    const css = SiteExtensionSpec._code(input.css, 'css');
    const js = SiteExtensionSpec._code(input.js, 'js');
    if (!css && !js) throw new Error('A site extension needs css, js or both');
    SiteExtensionSpec.checkJs(js);
    return { name, site, description: SiteExtensionSpec._description(input.description), css, js };
  }

  static checkJs(js) {
    if (!js) return;
    try {
      new vm.Script(`[${SiteExtensionSpec.wrapped(js)}]`);
    } catch (err) {
      throw new Error(`The JavaScript does not compile: ${err && err.message}`);
    }
  }

  static wrapped(js) {
    return `(async function () {\n${js}\n})`;
  }

  static _name(name) {
    const text = String(name || '').replace(/\s+/g, ' ').trim();
    if (!text) throw new Error('A site extension needs a name');
    return text.slice(0, SiteExtensionSpec.NAME_CHARS);
  }

  static _site(site) {
    const normalized = SiteMatch.normalize(site);
    if (!normalized) throw new Error('A site extension needs the site it runs on (a host name such as example.com)');
    return normalized;
  }

  static _description(description) {
    return String(description || '').replace(/\s+/g, ' ').trim().slice(0, SiteExtensionSpec.DESCRIPTION_CHARS);
  }

  static _code(code, kind) {
    const text = String(code == null ? '' : code).trim();
    if (text.length > SiteExtensionSpec.CODE_CHARS) throw new Error(`The ${kind} is too long (${text.length} characters, the limit is ${SiteExtensionSpec.CODE_CHARS})`);
    return text;
  }
}

module.exports = SiteExtensionSpec;
