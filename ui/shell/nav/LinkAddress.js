import FilePathAddress from '../omnibox/FilePathAddress.js';

export default class LinkAddress {
  static MAX_REST = 1000;

  static ENCODED_LETTERS = /(?:%[89a-f][0-9a-f])+/gi;

  static UNSAFE = /[\p{C}\p{Z}\p{Default_Ignorable_Code_Point}]/gu;

  static partsOf(url) {
    const text = FilePathAddress.pathOf(url) || String(url || '');
    const parsed = LinkAddress._parse(text);
    if (!parsed || !parsed.host) return { lead: '', host: '', rest: LinkAddress._readable(text) };
    return {
      lead: `${parsed.protocol}//`,
      host: parsed.host,
      rest: LinkAddress._readable(parsed.pathname + parsed.search + parsed.hash),
    };
  }

  static _parse(text) {
    try { return new URL(text); } catch (_) { return null; }
  }

  static _readable(text) {
    return text.slice(0, LinkAddress.MAX_REST).replace(LinkAddress.ENCODED_LETTERS, LinkAddress._decodeRun);
  }

  static _decodeRun(run) {
    try { return decodeURIComponent(run).replace(LinkAddress.UNSAFE, encodeURIComponent); } catch (_) { return run; }
  }
}
