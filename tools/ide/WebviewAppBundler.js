const fs = require('fs');
const path = require('path');
const ModuleScriptBundler = require('../../core/llm-server/chat/ModuleScriptBundler');

class WebviewAppBundler {
  static ENTRY = 'ide/webview/ui/entry.js';
  static VENDOR_SCRIPTS = ['core/llm-server/ui/resonant.js'];

  static bundle(root, entry = WebviewAppBundler.ENTRY) {
    const readAsset = (urlPath) => fs.readFileSync(WebviewAppBundler._fileFor(root, urlPath), 'utf8');
    const modules = new ModuleScriptBundler({ readAsset }).bundle('/' + entry);
    return WebviewAppBundler._vendorScripts(root).concat(modules).join('\n');
  }

  static _fileFor(root, urlPath) {
    return path.join(root, decodeURIComponent(urlPath));
  }

  static _vendorScripts(root) {
    return WebviewAppBundler.VENDOR_SCRIPTS.map((rel) => fs.readFileSync(path.join(root, rel), 'utf8'));
  }
}

module.exports = WebviewAppBundler;
