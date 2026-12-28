const SiteExtensionSpec = require('../SiteExtensionSpec');

function siteExtensionRuntime() {
  var SETTLE_MS = 150;
  var all = window.__lumaSiteExtensions || (window.__lumaSiteExtensions = {});

  var constructedSheet = function () {
    try {
      var sheet = new CSSStyleSheet();
      document.adoptedStyleSheets = Array.prototype.slice.call(document.adoptedStyleSheets).concat([sheet]);
      return sheet;
    } catch (e) {
      return null;
    }
  };
  var styleElement = function (id) {
    var style = document.createElement('style');
    style.setAttribute('data-luma-site-extension', id);
    (document.head || document.documentElement).appendChild(style);
    return style;
  };
  var removeCss = function (entry) {
    if (entry.sheet) {
      document.adoptedStyleSheets = Array.prototype.filter.call(document.adoptedStyleSheets, function (sheet) { return sheet !== entry.sheet; });
      entry.sheet = null;
    }
    if (entry.style) {
      if (entry.style.parentNode) entry.style.parentNode.removeChild(entry.style);
      entry.style = null;
    }
  };
  var setCss = function (id, entry, css) {
    if (!css) return removeCss(entry);
    if (!entry.sheet && !entry.style) entry.sheet = constructedSheet();
    if (entry.sheet) return entry.sheet.replaceSync(css);
    if (!entry.style) entry.style = styleElement(id);
    entry.style.textContent = css;
  };
  var whenDomReady = function () {
    if (document.readyState !== 'loading') return Promise.resolve();
    return new Promise(function (resolve) { document.addEventListener('DOMContentLoaded', function () { resolve(); }, { once: true }); });
  };
  var start = function (entry, run) {
    var finished = Promise.resolve().then(run).then(function () {}, function (err) {
      entry.error = String((err && err.message) || err);
    });
    return Promise.race([finished, new Promise(function (resolve) { setTimeout(resolve, SETTLE_MS); })]);
  };
  var place = function (wanted) {
    var entry = all[wanted.id] || (all[wanted.id] = { version: null, sheet: null, style: null, ran: false, retired: false, error: null, settled: null });
    var same = entry.version === wanted.version;
    if (same && !entry.retired) return 'unchanged';
    entry.retired = false;
    setCss(wanted.id, entry, wanted.css);
    if (same) return 'unchanged';
    if (entry.ran) return 'stale';
    entry.version = wanted.version;
    entry.error = null;
    if (!wanted.run) return 'applied';
    entry.ran = true;
    entry.settled = whenDomReady().then(function () { return start(entry, wanted.run); });
    return 'applied';
  };
  var retire = function (keepIds) {
    var left = false;
    Object.keys(all).forEach(function (id) {
      if (keepIds.indexOf(id) !== -1) return;
      removeCss(all[id]);
      if (all[id].ran) { all[id].retired = true; left = true; } else delete all[id];
    });
    return left;
  };

  return {
    sync: function (wanted) {
      var stale = retire(wanted.map(function (item) { return item.id; }));
      wanted.forEach(function (item) {
        try {
          if (place(item) === 'stale') stale = true;
        } catch (err) {
          all[item.id].error = String((err && err.message) || err);
        }
      });
      return { stale: stale, left: Object.keys(all).length };
    },

    settled: function (ids) {
      return Promise.all(ids.map(function (id) { return all[id] ? all[id].settled : null; })).then(function () {
        var errors = {};
        ids.forEach(function (id) { errors[id] = (all[id] && all[id].error) || null; });
        return errors;
      });
    },
  };
}

function siteExtensionElementAt(x, y) {
  var TEXT_CHARS = 160;
  var HTML_CHARS = 700;
  var PATH_DEPTH = 5;
  var el = document.elementFromPoint(x, y);
  if (!el || el === document.documentElement || el === document.body) return null;
  var label = function (node) {
    var part = node.tagName.toLowerCase();
    if (node.id) part += '#' + node.id;
    var classes = typeof node.className === 'string' ? node.className.trim().split(/\s+/).filter(Boolean).slice(0, 3) : [];
    return classes.length ? part + '.' + classes.join('.') : part;
  };
  var path = [];
  for (var node = el; node && node.nodeType === 1 && node !== document.body && path.length < PATH_DEPTH; node = node.parentElement) path.unshift(label(node));
  var text = String(el.innerText != null ? el.innerText : (el.textContent || '')).replace(/\s+/g, ' ').trim();
  var html = String(el.outerHTML || '');
  return {
    tag: el.tagName.toLowerCase(),
    id: el.id || null,
    path: path.join(' > '),
    text: text.slice(0, TEXT_CHARS),
    html: html.length > HTML_CHARS ? html.slice(0, HTML_CHARS) + '...' : html,
  };
}

class PageScripts {
  static RUNTIME = `(${siteExtensionRuntime.toString()})()`;

  static sync(extensions) {
    return `${PageScripts.RUNTIME}.sync([${extensions.map(PageScripts._wanted).join(', ')}])`;
  }

  static settled(ids) {
    return `${PageScripts.RUNTIME}.settled(${JSON.stringify(ids)})`;
  }

  static elementAt(x, y) {
    return `(${siteExtensionElementAt.toString()})(${Number(x) || 0}, ${Number(y) || 0})`;
  }

  static _wanted(extension) {
    const fields = JSON.stringify({ id: extension.id, version: extension.updatedAt, css: extension.css || '' });
    const run = extension.js ? SiteExtensionSpec.wrapped(extension.js) : 'null';
    return `Object.assign(${fields}, { run: ${run} })`;
  }
}

module.exports = PageScripts;
