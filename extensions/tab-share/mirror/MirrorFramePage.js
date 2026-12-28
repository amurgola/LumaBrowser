const crypto = require('crypto');
const ScriptBundle = require('./ScriptBundle');

class MirrorFramePage {
  static POLICY = [
    "default-src 'none'",
    "script-src 'nonce-{nonce}'",
    "style-src * data: blob: 'unsafe-inline'",
    'img-src * data: blob:',
    'font-src * data: blob:',
    'media-src * data: blob:',
    'base-uri http: https:',
    "form-action 'none'",
    "frame-src 'none'",
    "object-src 'none'",
    "connect-src 'none'",
    "worker-src 'none'",
  ].join('; ');

  static render({ nonce = crypto.randomBytes(16).toString('base64'), script = ScriptBundle.frame() } = {}) {
    return {
      html: `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body><script nonce="${nonce}">${MirrorFramePage._inline(script)}</script></body></html>`,
      headers: {
        'Content-Security-Policy': MirrorFramePage.POLICY.replace('{nonce}', nonce),
        'Referrer-Policy': 'no-referrer',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    };
  }

  static _inline(script) {
    return script.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
  }
}

module.exports = MirrorFramePage;
