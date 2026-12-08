const DocumentKind = require('../../../shared/content/DocumentKind');
const DocumentText = require('../../../shared/content/DocumentText');
const SafeFetch = require('../SafeFetch');
const ResponseCharset = require('../safe-fetch/ResponseCharset');
const BoilerplateTrimmer = require('./BoilerplateTrimmer');
const LookupReply = require('./LookupReply');
const PageClassifier = require('./PageClassifier');
const ResponseText = require('./ResponseText');

class PageReader {
  static HEADLESS_TIMEOUT_WITH_TAB_MS = 10000;
  static RAW_BYTE_LIMIT = 3 * 1024 * 1024;
  static DOWNLOAD_BYTE_LIMIT = DocumentText.MAX_BYTES;
  static MIN_RENDERED_CHARS = 120;

  static DOCUMENT_NEXT_STEP = 'Use a different source: an HTML version of the same document, its abstract or '
    + 'publisher page, or a search for the facts you need.';

  static read(url, options) {
    return new PageReader(url, options).execute();
  }

  constructor(url, { timeoutMs, tabRender = null, fetcher = SafeFetch.fetch, onProgress = null } = {}) {
    this._url = url;
    this._timeoutMs = timeoutMs;
    this._tabRender = typeof tabRender === 'function' ? tabRender : null;
    this._fetcher = fetcher;
    this._onProgress = typeof onProgress === 'function' ? onProgress : null;
  }

  async execute() {
    await this._fetchHeadless();
    const file = await this._readFile();
    if (file) return file;
    const rendered = await this._renderInTab();
    if (rendered) return this._document(rendered, { url: this._url, viaBrowser: true });
    return this._headlessFailure()
      || this._document(this._headlessText, { url: this._finalUrl(), status: this._res.status, rawCut: !!this._page.truncated });
  }

  _progress(message) {
    if (!this._onProgress) return;
    try { this._onProgress(message); } catch (_) {}
  }

  async _fetchHeadless() {
    this._progress(`Fetching ${PageReader.hostOf(this._url)}…`);
    const timeoutMs = this._timeoutMs || (this._tabRender ? PageReader.HEADLESS_TIMEOUT_WITH_TAB_MS : undefined);
    this._res = await this._fetcher(this._url, { timeoutMs, maxBytes: PageReader.DOWNLOAD_BYTE_LIMIT, raw: true });
    this._httpOk = this._res.ok && this._res.status < 400;
    this._bytes = PageReader._bytesOf(this._res);
    this._kind = this._httpOk ? DocumentKind.of({ contentType: this._res.contentType, url: this._finalUrl(), bytes: this._bytes }) : null;
    this._binary = this._httpOk && !this._kind && DocumentKind.isBinary(this._bytes);
    this._page = PageReader._pageBody(this._res, this._bytes);
    this._headlessText = this._httpOk && !this._kind && !this._binary ? ResponseText.toText(this._page) : '';
  }

  static _bytesOf(res) {
    if (Buffer.isBuffer(res.bytes)) return res.bytes;
    return Buffer.from(typeof res.body === 'string' ? res.body : '', 'utf8');
  }

  static _pageBody(res, bytes) {
    if (!Buffer.isBuffer(res.bytes) || bytes.length <= PageReader.RAW_BYTE_LIMIT) return res;
    const body = bytes.subarray(0, PageReader.RAW_BYTE_LIMIT).toString(ResponseCharset.encodingFor(res.contentType));
    return { ...res, body, truncated: true };
  }

  async _readFile() {
    if (this._binary) {
      return LookupReply.fail(
        `${this._url} is a binary file (${this._res.contentType || 'no content type'}), not a page or a document web_search can read.`,
        PageReader.DOCUMENT_NEXT_STEP,
      );
    }
    if (!this._kind) return null;
    this._progress(`Reading the ${DocumentText.LABELS[this._kind]} from ${PageReader.hostOf(this._url)}…`);
    const read = await DocumentText.read({
      kind: this._kind, bytes: this._bytes, contentType: this._res.contentType, name: PageReader.fileNameOf(this._finalUrl()), truncated: !!this._res.truncated,
    });
    if (!read.ok) return LookupReply.fail(`${this._url} ${read.message}.`, PageReader.DOCUMENT_NEXT_STEP);
    return {
      success: true,
      document: {
        requestedUrl: this._url, url: this._finalUrl(), viaBrowser: false, status: this._res.status, rawCut: false,
        text: read.text, trimmedBlocks: 0, fetchedAt: Date.now(), file: { description: read.description, cutNote: read.cutNote },
      },
    };
  }

  async _renderInTab() {
    this._triedTab = !!this._tabRender && (this._httpOk ? ResponseText.isHtml(this._page) : PageClassifier.tabMightSucceed(this._res));
    if (!this._triedTab) return null;
    this._progress(`Rendering ${PageReader.hostOf(this._url)} in a browser tab…`);
    const text = await Promise.resolve()
      .then(() => this._tabRender(this._url, { timeoutMs: this._timeoutMs }))
      .catch(() => null);
    if (!text || text.trim().length <= PageReader.MIN_RENDERED_CHARS || PageClassifier.isChallenge(text)) return null;
    return text;
  }

  _headlessFailure() {
    const res = this._res;
    if (!res.ok) return LookupReply.fail(`Could not reach ${this._url}: ${LookupReply.reasonOf(res.error)}.`, LookupReply.SEARCH_INSTEAD);
    if (res.status === 404 || res.status === 410) {
      return LookupReply.fail(`${this._url} does not exist (the server answered HTTP ${res.status}).`, LookupReply.SEARCH_INSTEAD);
    }
    if (res.status >= 400) return LookupReply.fail(`${this._url} was refused with HTTP ${res.status}${this._tabNote()}.`, LookupReply.OTHER_SOURCE);
    if (!this._headlessText) {
      return LookupReply.fail(`${this._url} loaded (HTTP ${res.status}) but held no readable text.`, 'Use a different source, or open it with the browser tools.');
    }
    if (PageClassifier.isChallenge(this._headlessText)) {
      return LookupReply.fail(`${this._url} served a bot check instead of its content${this._tabNote()}.`, LookupReply.OTHER_SOURCE);
    }
    return null;
  }

  _finalUrl() {
    return this._res.finalUrl || this._url;
  }

  static hostOf(url) {
    try { return new URL(url).hostname || url; } catch (_) { return String(url); }
  }

  static fileNameOf(url) {
    try {
      return decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
    } catch (_) {
      return '';
    }
  }

  _tabNote() {
    return this._triedTab ? ', and a browser tab was turned away too' : '';
  }

  _document(rawText, facts) {
    const { text, trimmedBlocks } = BoilerplateTrimmer.trim(rawText);
    return {
      success: true,
      document: { requestedUrl: this._url, viaBrowser: false, rawCut: false, ...facts, text, trimmedBlocks, fetchedAt: Date.now() },
    };
  }
}

module.exports = PageReader;
