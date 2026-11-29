# TlsSharingServer

`core/network-sharing/host/TlsSharingServer.js`

The HTTPS listener for the Network Sharing API. It mounts the same
[SharingRouter](routes/SharingRouter.md) at the same `/sharing` prefix as the
plain REST gateway mount, behind the app-managed self-signed certificate
([HostCertificate](../tls/HostCertificate.md)), so a paired client only swaps
origin. Extends [SharingListener](SharingListener.md).

## Methods

- `new TlsSharingServer({ hostService, getCredentials })`: `hostService` is the
  SharingHostService (throws without one). `getCredentials()` returns
  `{ keyPem, certPem, fingerprint256 }` and defaults to
  `HostCertificate.getOrCreate({ commonName: hostService.getInstanceName() })`.
- `start(port)` resolves `{ success, port, fingerprint256 }` or
  `{ success: false, error }`. A certificate that cannot be loaded (or has no key
  or cert) resolves `Could not load the sharing TLS certificate: <reason>`.
- `stop()`, `isRunning()`, `getPort()` from SharingListener.
- `getFingerprint()`: SHA-256 fingerprint (colon-separated) of the served
  certificate, null while not serving.
- The app parses JSON up to `TlsSharingServer.BODY_LIMIT` (`50mb`, the REST
  gateway's limit, because images ride as base64 JSON).
- After `/sharing`, while the web backend is on (`hostService.webClientApp()` is not null), every other request goes
  to the web backend's own app ([WebAppServer](../webapp/WebAppServer.md)`.sharedApp()`): the web client, the
  Dashboard mirror and both event streams, share links. Trigger webhooks (`/hooks`) are not served here: this app's
  JSON parser has already read the body their signature check needs. With the web backend off the listener serves
  `/sharing` only, as before.

## Encrypted by default for phones

The Android app reaches a host the way a paired LumaBrowser does (`PeerTlsUpgrade`): it reads `/sharing/info` on
the plain address, moves to the advertised TLS port, checks the presented certificate against the advertised
fingerprint and pins it. Serving the web client here is what lets it use that pinned origin for the chat, the
Dashboard and notifications, and a pinned https origin is a secure context, so the web client's microphone works.

## Why

Its own port, not the gateway's: Node cannot serve http and https on one
socket, and the gateway port is load-bearing for the local UI. The plain mount
stays for `/sharing/info` discovery and for peers paired before TLS; new
pairings upgrade here and pin the certificate, encrypting LAN chat and image
traffic. Lifecycle is owned by SharingHostService through
[HostListeners](HostListeners.md): running iff sharing is enabled; a failed
start degrades sharing to plain HTTP.
