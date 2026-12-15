# GooglePushDevice

`core/web-push/GooglePushDevice.js`

Registers this install with Google's push service the way Chrome does: a
device check-in, then one registration per site subscription whose sender is
the site's application server key. That registration yields the token a
standard Web Push endpoint is built from. The check-in and registration
requests are the `@eneris/push-receiver` library's (`dist/gcm`); removing a
registration is a request of its own. Used by
[WebPushService](WebPushService.md). CommonJS.

## Methods

- `new GooglePushDevice({ gcm, fetchFn, chromeVersion, platform })`. The
  library is required on first use.
- `checkIn(known)` resolves `{ androidId, securityToken }`: a new device, or
  the known one checked in again. The request names this build's Chrome
  version, platform and time zone.
- `register(device, { origin, applicationServerKey })` resolves `{ appId,
  token, endpoint, keys }`. `endpoint` is `ENDPOINT_BASE` plus the token;
  `keys` are the subscription's own, from `createKeys()`.
- `unregister(device, { appId, applicationServerKey })`: posts
  `delete=true` for that subscription to `REGISTER_URL`, signed as the device.
  Google then answers the site's server 410 for the endpoint. Throws when
  Google refuses.
- `GooglePushDevice.createKeys()`: a P-256 key pair and a 16 byte auth secret,
  base64url (RFC 8291).

## Verified

On 2026-12-11 against Google's servers: several subscriptions on one device
arrive on the one connection, each named by its `appId`; a subscription made
while the device is logged in accepts pushes at once; after `unregister` a
sender gets 410.

A new subscription is not always accepted at once. Measured the same day over
about forty throwaway devices: a push sent in the first seconds after
`register` was answered 410 in roughly half the attempts, for 0.3 to 7 s
(once more than 8 s), sometimes flapping between 201 and 410, and then always
201. It happens on a device that has been connected for a minute as well as on
a new one, and a pause before or after registering does not prevent it, so it
is the push service settling and nothing waits for it here. A site's server
that pushes in the very first seconds can see a 410.
