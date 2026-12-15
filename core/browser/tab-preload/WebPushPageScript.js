class WebPushPageScript {
  static REQUEST_KEY = '__lumaWebPushRequest';
  static REPLY_KEY = '__lumaWebPushReply';

  static build() {
    return `(function() {
  var managerProto = window.PushManager && window.PushManager.prototype;
  var registrationProto = window.ServiceWorkerRegistration && window.ServiceWorkerRegistration.prototype;
  var managerGetter = registrationProto && Object.getOwnPropertyDescriptor(registrationProto, 'pushManager');
  if (!managerProto || !managerGetter || typeof managerGetter.get !== 'function') return;

  // A PushManager does not say which registration it belongs to, so each one handed out is remembered.
  var scopes = new WeakMap();
  Object.defineProperty(registrationProto, 'pushManager', {
    configurable: true,
    enumerable: managerGetter.enumerable,
    get: function() {
      var manager = managerGetter.get.call(this);
      try { scopes.set(manager, this.scope); } catch (_) {}
      return manager;
    }
  });

  var pending = {};
  var nextId = 1;
  window.addEventListener('message', function(event) {
    var reply = event.data;
    if (event.source !== window || !reply || reply.${WebPushPageScript.REPLY_KEY} !== true) return;
    var waiting = pending[reply.id];
    if (!waiting) return;
    delete pending[reply.id];
    if (reply.ok) waiting.resolve(reply.value);
    else waiting.reject(new DOMException(reply.message || 'Registration failed', reply.name || 'AbortError'));
  });

  function ask(op, args) {
    return new Promise(function(resolve, reject) {
      var id = nextId++;
      pending[id] = { resolve: resolve, reject: reject };
      window.postMessage({ ${WebPushPageScript.REQUEST_KEY}: true, id: id, op: op, args: args }, '*');
    });
  }

  function toBase64Url(key) {
    if (typeof key === 'string') return key.replace(/=+$/, '').replace(/\\+/g, '-').replace(/\\//g, '_');
    var bytes = key instanceof ArrayBuffer ? new Uint8Array(key) : new Uint8Array(key.buffer, key.byteOffset, key.byteLength);
    var text = '';
    for (var i = 0; i < bytes.length; i++) text += String.fromCharCode(bytes[i]);
    return btoa(text).replace(/=+$/, '').replace(/\\+/g, '-').replace(/\\//g, '_');
  }

  function toBuffer(base64Url) {
    var text = atob(String(base64Url).replace(/-/g, '+').replace(/_/g, '/'));
    var bytes = new Uint8Array(text.length);
    for (var i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return bytes.buffer;
  }

  // What the app knows of a subscription, as the PushSubscription a page expects; null stays null.
  function subscriptionOf(record, scope) {
    if (!record) return null;
    var subscription = Object.create(window.PushSubscription ? window.PushSubscription.prototype : Object.prototype);
    function fixed(name, value) { Object.defineProperty(subscription, name, { value: value, enumerable: true }); }
    fixed('endpoint', record.endpoint);
    fixed('expirationTime', null);
    fixed('options', { userVisibleOnly: true, applicationServerKey: toBuffer(record.applicationServerKey) });
    fixed('getKey', function(name) {
      var key = name === 'p256dh' ? record.keys.p256dh : (name === 'auth' ? record.keys.auth : null);
      return key ? toBuffer(key) : null;
    });
    fixed('toJSON', function() {
      return { endpoint: record.endpoint, expirationTime: null, keys: { p256dh: record.keys.p256dh, auth: record.keys.auth } };
    });
    fixed('unsubscribe', function() { return ask('unsubscribe', { scope: scope }); });
    return subscription;
  }

  managerProto.subscribe = function(options) {
    var scope = scopes.get(this);
    var key = options && options.applicationServerKey;
    if (!scope) return Promise.reject(new DOMException('Registration failed - no service worker registration', 'InvalidStateError'));
    if (!key) return Promise.reject(new DOMException('Registration failed - missing applicationServerKey', 'NotSupportedError'));
    return ask('subscribe', { scope: scope, applicationServerKey: toBase64Url(key) }).then(function(record) { return subscriptionOf(record, scope); });
  };

  managerProto.getSubscription = function() {
    var scope = scopes.get(this);
    if (!scope) return Promise.resolve(null);
    return ask('getSubscription', { scope: scope }).then(function(record) { return subscriptionOf(record, scope); });
  };
})();`;
  }
}

module.exports = WebPushPageScript;
