class PasskeyShim {
  static NO_OS_DIALOG_PLATFORM = 'linux';

  static SOURCE = PasskeyShim.sourceFor(process.platform);

  static sourceFor(platform) {
    const holdWithoutGesture = platform !== PasskeyShim.NO_OS_DIALOG_PLATFORM;
    return `(function() {
  try {
    if (window.__lumaPasskeyShim) return;
    Object.defineProperty(window, '__lumaPasskeyShim', { value: true });
    var creds = navigator.credentials;
    if (!creds || typeof creds.get !== 'function') return;
    var PKC = window.PublicKeyCredential;
    if (PKC && typeof PKC.isConditionalMediationAvailable === 'function') {
      PKC.isConditionalMediationAvailable = function() { return Promise.resolve(false); };
    }
    // Electron rejects every get/store/preventSilentAccess that needs the browser's password store with this error;
    // Chrome with no saved password answers null, undefined and undefined. Any other outcome passes through.
    var noStore = function(call, emptyAnswer) {
      return function() {
        var pending;
        try { pending = Promise.resolve(call.apply(creds, arguments)); } catch (err) { pending = Promise.reject(err); }
        return pending.catch(function(err) {
          if (err && err.name === 'NotSupportedError' && /Credential Management service/.test(err.message || '')) return emptyAnswer;
          throw err;
        });
      };
    };
    var asNative = function(fn, name) {
      try {
        Object.defineProperty(fn, 'toString', { value: function() { return 'function ' + name + '() { [native code] }'; } });
      } catch (_) {}
      return fn;
    };
    if (typeof creds.store === 'function') creds.store = asNative(noStore(creds.store, undefined), 'store');
    if (typeof creds.preventSilentAccess === 'function') {
      creds.preventSilentAccess = asNative(noStore(creds.preventSilentAccess, undefined), 'preventSilentAccess');
    }
    var nativeGet = noStore(creds.get, null);
    var patched = function get(options) {
      var o = options || {};
      var passkey = !!o.publicKey;
      var gesture = !!(navigator.userActivation && navigator.userActivation.isActive);
      if (passkey && (o.mediation === 'conditional' || (${holdWithoutGesture} && !gesture))) {
        return new Promise(function(_resolve, reject) {
          var sig = o.signal;
          if (sig) {
            if (sig.aborted) { reject(sig.reason || new DOMException('The operation was aborted.', 'AbortError')); return; }
            sig.addEventListener('abort', function() {
              reject(sig.reason || new DOMException('The operation was aborted.', 'AbortError'));
            }, { once: true });
          }
        });
      }
      return nativeGet(options);
    };
    creds.get = asNative(patched, 'get');
  } catch (_) { /* never break the page */ }
})();`;
  }
}

module.exports = PasskeyShim;
