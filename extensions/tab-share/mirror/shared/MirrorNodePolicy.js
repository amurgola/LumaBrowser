class MirrorNodePolicy {
  static DROPPED_TAGS = new Set([
    'script', 'noscript', 'template', 'meta', 'base', 'object', 'embed', 'applet', 'frame', 'frameset', 'portal',
  ]);

  static DROPPED_ATTRIBUTES = new Set([
    'referrerpolicy', 'nonce', 'integrity', 'crossorigin', 'ping', 'autofocus', 'autoplay', 'srcdoc',
  ]);

  static URL_ATTRIBUTES = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster', 'data', 'background']);

  static SCRIPT_URL = /^(javascript|vbscript):/;
  static URL_NOISE = /[\u0000-\u0020]/g;
  static SECRET_TYPES = new Set(['password', 'hidden']);
  static LOCAL_INPUT_TYPES = new Set(['date', 'time', 'datetime-local', 'month', 'week', 'color', 'range']);
  static MASK = '\u2022';

  keepsElement(tag, attributeOf) {
    if (MirrorNodePolicy.DROPPED_TAGS.has(tag)) return false;
    if (tag === 'link') return MirrorNodePolicy._isStylesheetLink(attributeOf);
    return true;
  }

  attributeValue(tag, name, value, attributeOf) {
    const key = name.toLowerCase();
    if (key.startsWith('on') || MirrorNodePolicy.DROPPED_ATTRIBUTES.has(key)) return null;
    if (tag === 'iframe' && key === 'src') return null;
    if (key === 'value' && MirrorNodePolicy._isSecret(tag, attributeOf)) return null;
    if (MirrorNodePolicy.URL_ATTRIBUTES.has(key) && MirrorNodePolicy._runsScript(value)) return '#';
    return value;
  }

  fieldValue(tag, type, value) {
    if (tag !== 'input') return value;
    if (type === 'password') return MirrorNodePolicy.MASK.repeat(value.length);
    if (type === 'hidden' || type === 'file') return '';
    return value;
  }

  isLocalControl(tag, type) {
    if (tag === 'select') return true;
    return tag === 'input' && MirrorNodePolicy.LOCAL_INPUT_TYPES.has(String(type || '').toLowerCase());
  }

  static _isStylesheetLink(attributeOf) {
    const rel = String(attributeOf('rel') || '').toLowerCase().split(/\s+/);
    return rel.includes('stylesheet');
  }

  static _isSecret(tag, attributeOf) {
    return tag === 'input' && MirrorNodePolicy.SECRET_TYPES.has(String(attributeOf('type') || '').toLowerCase());
  }

  static _runsScript(value) {
    const url = String(value).replace(MirrorNodePolicy.URL_NOISE, '').toLowerCase();
    return MirrorNodePolicy.SCRIPT_URL.test(url);
  }
}

if (typeof module !== 'undefined') module.exports = MirrorNodePolicy;
