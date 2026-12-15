# PushSubscriptionStore

`core/web-push/PushSubscriptionStore.js`

What Web Push must keep between runs, in the settings db under
`core.webPush.state` as one record sealed by the OS keychain
([OsKeychain](../shared/OsKeychain.md)): the device Google's push service
knows this install as, every site's subscription with its private key, and
the ids of the last pushes handled. Used by
[WebPushService](WebPushService.md). CommonJS.

The keychain is asynchronous, so `open()` decrypts the record once. Reads then
answer from memory, and a change updates memory at once while its sealed
record follows to the database, one write after another. A record this OS
account cannot open starts over empty: sites subscribe again on their next
visit.

## Methods

- `new PushSubscriptionStore(db, { cipher, log })`.
- `open()`: decrypts the stored record. Run once, before anything else.
- `idle()`: resolves once every change so far is in the database.
- `device()` / `setDevice({ androidId, securityToken })`.
- `all()`, `find(partition, scope)`, `byAppId(appId)`: copies. A service
  worker registration has at most one subscription; `appId` is the name
  Google's push service addresses it by.
- `add(subscription)`, `remove(appId)` (whether there was one).
- `receivedIds()`, `noteReceived(persistentId)`: false for a push already
  handled, so one redelivered after a reconnect is not shown twice. The newest
  `MAX_RECEIVED_IDS` (100) are kept.

## A subscription

`{ appId, partition, origin, scope, applicationServerKey, token, endpoint,
keys: { privateKey, publicKey, authSecret }, createdAt }`. `partition` is the
session's storage path.
