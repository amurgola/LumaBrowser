class InternalTabLoader {
  static ERR_ABORTED = -3;
  static DEFAULT_RETRIES = 8;
  static DEFAULT_RETRY_DELAY_MS = 600;
  static STALL_MS = 5000;

  static wire(service, wc, options = {}) {
    const loader = new InternalTabLoader(service, wc, options);
    loader._attach();
    return loader;
  }

  static reloadIfStale(service, wc) {
    if (InternalTabLoader._isServingFile(service)) return;
    if (!wc || wc.isDestroyed()) return;
    if (service.tabLoadedOk && wc.getURL() === service.tabHtmlUrl) return;
    wc.loadURL(service.tabHtmlUrl).catch(() => {});
  }

  static _isServingFile(service) {
    return service.tabHtmlUrl === service.tabHtmlFileUrl;
  }

  constructor(service, wc, { retries = InternalTabLoader.DEFAULT_RETRIES, retryDelayMs = InternalTabLoader.DEFAULT_RETRY_DELAY_MS, stallMs = InternalTabLoader.STALL_MS } = {}) {
    this._service = service;
    this._wc = wc;
    this._retries = retries;
    this._retryDelayMs = retryDelayMs;
    this._stallMs = stallMs;
    this._stallTimer = null;
    this._navFailed = false;
    this._attempts = 0;
  }

  _attach() {
    this._service.tabLoadedOk = false;
    this._wc.on('did-start-navigation', (details, _url, isInPlace, isMainFrame) => this._onStartNavigation(isMainFrame, InternalTabLoader._sameDocument(details, isInPlace)));
    this._wc.on('did-fail-load', (_e, errorCode, _desc, _validatedURL, isMainFrame) => this._onFailLoad(errorCode, isMainFrame));
    this._wc.on('did-finish-load', () => this._onFinishLoad());
    this._wc.on('did-navigate', () => this._clearStall());
    this._wc.on('destroyed', () => this._clearStall());
  }

  _onStartNavigation(isMainFrame, sameDocument = false) {
    if (!isMainFrame || sameDocument) return;
    this._navFailed = false;
    this._armStall();
  }

  static _sameDocument(details, isInPlace) {
    if (details && typeof details.isSameDocument === 'boolean') return details.isSameDocument;
    return isInPlace === true;
  }

  _armStall() {
    this._clearStall();
    this._stallTimer = setTimeout(() => this._onStall(), this._stallMs);
  }

  _clearStall() {
    if (this._stallTimer) clearTimeout(this._stallTimer);
    this._stallTimer = null;
  }

  _onStall() {
    this._stallTimer = null;
    if (this._wc.isDestroyed()) return;
    this._attempts += 1;
    this._wc.loadURL(this._nextUrl()).catch(() => {});
  }

  _onFailLoad(errorCode, isMainFrame) {
    if (isMainFrame) this._clearStall();
    if (!isMainFrame || errorCode === InternalTabLoader.ERR_ABORTED) return;
    this._navFailed = true;
    this._service.tabLoadedOk = false;
    if (InternalTabLoader._isServingFile(this._service)) return;
    this._attempts += 1;
    this._scheduleRetry(this._nextUrl());
  }

  _onFinishLoad() {
    this._service.tabLoadedOk = !this._navFailed;
    if (!this._service.tabLoadedOk) return;
    if (this._needsIdentityCheck()) this._verifyOurPage();
    else this._attempts = 0;
  }

  _needsIdentityCheck() {
    if (!this._service.tabMarkerId || typeof this._wc.executeJavaScript !== 'function') return false;
    if (InternalTabLoader._isServingFile(this._service)) return false;
    return !String(this._wc.getURL() || '').startsWith('file:');
  }

  _verifyOurPage() {
    const marker = this._service.tabMarkerId;
    this._wc.executeJavaScript(`!!document.getElementById(${JSON.stringify(marker)})`, true)
      .then((ours) => {
        if (ours === false) this._onForeignPage();
        else this._attempts = 0;
      })
      .catch(() => {});
  }

  _onForeignPage() {
    if (this._wc.isDestroyed() || this._service.tabLoadedOk !== true) return;
    this._navFailed = true;
    this._service.tabLoadedOk = false;
    this._attempts += 1;
    this._scheduleRetry(this._nextUrl());
  }

  _nextUrl() {
    return this._attempts <= this._retries ? this._service.tabHtmlUrl : this._service.tabHtmlFileUrl;
  }

  _scheduleRetry(url) {
    setTimeout(() => {
      if (!this._wc.isDestroyed() && !this._service.tabLoadedOk) this._wc.loadURL(url).catch(() => {});
    }, this._retryDelayMs);
  }
}

module.exports = InternalTabLoader;
