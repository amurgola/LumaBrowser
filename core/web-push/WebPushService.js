const EventEmitter = require('events');
const WebPushError = require('./WebPushError');
const PushSubscriptionStore = require('./PushSubscriptionStore');
const GooglePushDevice = require('./GooglePushDevice');
const GooglePushConnection = require('./GooglePushConnection');
const PushMessageDecryptor = require('./PushMessageDecryptor');
const ServiceWorkerPushDelivery = require('./ServiceWorkerPushDelivery');
const WorkerNotificationCapture = require('./WorkerNotificationCapture');

class WebPushService extends EventEmitter {
  static NOTIFICATION_EVENT = 'notification';
  static CONNECT_TIMEOUT_MS = 20000;
  static SERVER_KEY_BYTES = 65;
  static WEB_ORIGIN = /^https:\/\/|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i;
  static DELETED_MESSAGES = 'deleted_messages';

  constructor({ store, device, connection, decryptor, delivery, capture, mayNotify, now = () => Date.now(), log = console, connectTimeoutMs = WebPushService.CONNECT_TIMEOUT_MS }) {
    super();
    this._store = store;
    this._device = device;
    this._connection = connection;
    this._decryptor = decryptor;
    this._delivery = delivery;
    this._capture = capture;
    this._mayNotify = mayNotify;
    this._now = now;
    this._log = log;
    this._connectTimeoutMs = connectTimeoutMs;
    this._sessions = new Map();
    this._opened = null;
    this._connecting = null;
    this._changes = Promise.resolve();
    this._connection.on(GooglePushConnection.MESSAGE_EVENT, (message) => this._onMessage(message));
    this._capture.on(WorkerNotificationCapture.NOTIFICATION_EVENT, (captured) => this.emit(WebPushService.NOTIFICATION_EVENT, captured));
  }

  static create({ db, mayNotify, log = console }) {
    return new WebPushService({
      store: new PushSubscriptionStore(db, { log }),
      device: new GooglePushDevice(),
      connection: new GooglePushConnection(),
      decryptor: new PushMessageDecryptor(),
      delivery: new ServiceWorkerPushDelivery({ log }),
      capture: new WorkerNotificationCapture({ log }),
      mayNotify,
      log,
    });
  }

  attachSession(session) {
    const partition = WebPushService.partitionOf(session);
    if (!partition) return;
    this._sessions.set(partition, session);
    this._capture.attach(session);
  }

  start() {
    if (!this._opened) this._opened = this._open();
    return this._opened;
  }

  subscribe({ webContents, session, origin, scope, applicationServerKey }) {
    return this._inOrder(async () => {
      const request = this._checked({ webContents, session, origin, scope, applicationServerKey });
      await this.start();
      const existing = this._store.find(request.partition, request.scope);
      if (existing) return WebPushService._sameKeyOrRefuse(existing, request);
      const device = await this._connectedDevice();
      const registered = await this._device.register(device, request);
      const subscription = { ...registered, ...request, createdAt: this._now() };
      this._store.add(subscription);
      return WebPushService.pageView(subscription);
    });
  }

  async subscriptionFor({ session, scope }) {
    await this.start();
    const found = this._store.find(WebPushService.partitionOf(session), String(scope || ''));
    return found ? WebPushService.pageView(found) : null;
  }

  unsubscribe({ session, scope }) {
    return this._inOrder(async () => {
      await this.start();
      const found = this._store.find(WebPushService.partitionOf(session), String(scope || ''));
      if (!found) return false;
      await this._forget(found);
      return true;
    });
  }

  idle() {
    return this._store.idle();
  }

  dispose() {
    this._connection.close();
    this._delivery.dispose();
  }

  static pageView(subscription) {
    return {
      endpoint: subscription.endpoint,
      applicationServerKey: subscription.applicationServerKey,
      keys: { p256dh: subscription.keys.publicKey, auth: subscription.keys.authSecret },
    };
  }

  static partitionOf(session) {
    return (session && typeof session.storagePath === 'string' && session.storagePath) || null;
  }

  async _open() {
    await this._store.open();
    if (this._store.all().length) this._connect().catch((err) => this._log.warn('[web-push] the push connection could not be opened:', err && err.message));
  }

  _checked({ webContents, session, origin, scope, applicationServerKey }) {
    const partition = WebPushService.partitionOf(session);
    if (!partition) throw new WebPushError(WebPushError.NOT_SUPPORTED, 'Push is not available in a private window.');
    if (!WebPushService.WEB_ORIGIN.test(String(origin || ''))) throw new WebPushError(WebPushError.NOT_SUPPORTED, 'Push needs a secure page.');
    if (typeof scope !== 'string' || !scope.startsWith(`${origin}/`)) throw new WebPushError(WebPushError.INVALID_STATE, 'The service worker registration belongs to another site.');
    if (!WebPushService._isServerKey(applicationServerKey)) throw new WebPushError(WebPushError.NOT_SUPPORTED, 'Push needs an applicationServerKey (a P-256 public key).');
    if (!this._mayNotify(webContents, origin)) throw new WebPushError(WebPushError.NOT_ALLOWED, 'Registration failed - permission denied');
    return { partition, origin, scope, applicationServerKey };
  }

  static _isServerKey(key) {
    if (typeof key !== 'string' || !/^[A-Za-z0-9_-]+$/.test(key)) return false;
    const bytes = Buffer.from(key, 'base64url');
    return bytes.length === WebPushService.SERVER_KEY_BYTES && bytes[0] === 4;
  }

  static _sameKeyOrRefuse(existing, request) {
    if (existing.applicationServerKey !== request.applicationServerKey) {
      throw new WebPushError(WebPushError.INVALID_STATE, 'Registration failed - A subscription with a different applicationServerKey already exists; to change the applicationServerKey, unsubscribe then resubscribe.');
    }
    return WebPushService.pageView(existing);
  }

  async _connectedDevice() {
    let device = this._store.device();
    if (!device) {
      device = await this._unlessUnavailable(this._device.checkIn());
      this._store.setDevice(device);
    }
    await this._unlessUnavailable(this._connect());
    return device;
  }

  _connect() {
    if (!this._connecting) {
      this._connecting = this._connection.open(this._store.device(), this._store.receivedIds());
      this._connecting.catch(() => { this._connecting = null; });
    }
    return this._connecting;
  }

  _unlessUnavailable(promise) {
    const unavailable = () => new WebPushError(WebPushError.ABORTED, 'Registration failed - push service not available');
    let timer = null;
    const timeout = new Promise((_resolve, reject) => { timer = setTimeout(() => reject(unavailable()), this._connectTimeoutMs); });
    return Promise.race([promise.catch(() => { throw unavailable(); }), timeout]).finally(() => clearTimeout(timer));
  }

  async _onMessage(message) {
    try {
      await this._handle(message);
    } catch (err) {
      this._log.warn('[web-push] a push could not be handled:', err && err.message);
    }
  }

  async _handle({ appId, headers, payload, persistentId }) {
    const subscription = this._store.byAppId(appId);
    if (!subscription || !this._store.noteReceived(persistentId)) return;
    if (headers.message_type === WebPushService.DELETED_MESSAGES) return;
    const session = this._sessions.get(subscription.partition);
    if (!session) return;
    const data = this._decryptor.decrypt({ payload, headers, keys: subscription.keys }).toString('utf8');
    const delivered = await this._delivery.deliver(session, { origin: subscription.origin, scope: subscription.scope, data });
    if (!delivered) await this._forget(subscription);
  }

  async _forget(subscription) {
    this._store.remove(subscription.appId);
    const device = this._store.device();
    if (device) await this._device.unregister(device, subscription).catch((err) => this._log.warn('[web-push]', err && err.message));
    if (!this._store.all().length) {
      this._connection.close();
      this._connecting = null;
    }
  }

  _inOrder(change) {
    const result = this._changes.then(change, change);
    this._changes = result.catch(() => {});
    return result;
  }
}

module.exports = WebPushService;
