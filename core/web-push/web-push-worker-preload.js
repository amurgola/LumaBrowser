(function () {
  let contextBridge;
  let ipcRenderer;
  try {
    ({ contextBridge, ipcRenderer } = require('electron'));
  } catch (_) {
    return;
  }
  if (!contextBridge || !ipcRenderer || typeof contextBridge.executeInMainWorld !== 'function') return;

  const CHANNEL = 'web-push:worker-notification';
  const REPORTER = '__lumaWorkerNotification';
  const NATIVE_CHANNEL = 'notifications:native-available';
  const NATIVE_CHECK = '__lumaWorkerNativeNotifications';

  try {
    contextBridge.exposeInMainWorld(REPORTER, (payload) => ipcRenderer.send(CHANNEL, payload));
    contextBridge.exposeInMainWorld(NATIVE_CHECK, () => {
      if (typeof ipcRenderer.invoke !== 'function') return Promise.resolve(true);
      return ipcRenderer.invoke(NATIVE_CHANNEL).then((answer) => answer !== false, () => true);
    });
    contextBridge.executeInMainWorld({
      func: (reporterName, nativeCheckName) => {
        const proto = self.ServiceWorkerRegistration && self.ServiceWorkerRegistration.prototype;
        if (!proto || typeof proto.showNotification !== 'function') return;
        const plain = (value) => {
          try { return value === undefined ? null : JSON.parse(JSON.stringify(value)); } catch (_) { return null; }
        };
        const original = proto.showNotification;
        proto.showNotification = function (title, options) {
          const o = options || {};
          try {
            self[reporterName]({
              title: String(title),
              body: String(o.body || ''),
              icon: String(o.icon || ''),
              badge: String(o.badge || ''),
              tag: String(o.tag || ''),
              requireInteraction: !!o.requireInteraction,
              silent: !!o.silent,
              data: plain(o.data),
            });
          } catch (_) {}
          const registration = this;
          const args = arguments;
          let check;
          try { check = self[nativeCheckName](); } catch (_) { check = true; }
          return Promise.resolve(check).then((available) => (available === false ? undefined : original.apply(registration, args)));
        };
      },
      args: [REPORTER, NATIVE_CHECK],
    });
  } catch (err) {
    console.warn('[web-push] worker notifications are not reported:', err && err.message);
  }
})();
