# Android app

`mobile/android/` (Kotlin, Gradle 9.6.0 wrapper, Android Gradle Plugin 9.5.1 with its built-in Kotlin, compileSdk and
targetSdk 36, minSdk 29, JVM 17 bytecode)

A thin client for a LumaBrowser host's Network Sharing: the host's own web client in a web view (chat, and the
Dashboard when the host shares it), and the host's alerts as Android notifications through a foreground service
that holds `GET /sharing/events` open. No Firebase, no analytics; the app talks to the user's host only. Its one
runtime library beyond the Kotlin standard library is the Wearable Data Layer client (`play-services-wearable`),
used only to hand the sign-in to the watch app. Setup from the user's side is in
[features/android-app](../../features/android-app.md).

The Gradle project has three modules: `:app` (this phone app), `:wear` (the Wear OS app, [WearApp](WearApp.md)) and
`:shared` (an Android library with what both use: the `host`, `tls` and `store` packages below, `SseParser` and
`SseFrame`, `link/SessionHandoff`, the launcher art and the mark). The shared classes keep the package
`com.lumabyte.luma.mobile`.

## Packages (`com.lumabyte.luma.mobile`)

| Package | Classes |
|---|---|
| `connect` | `ConnectActivity`: address plus access key or PIN, `/sharing/info` and `/sharing/pair`, the plain-HTTP warning and consent, the self-signed certificate fingerprint check; `NearbyHosts`: the "On this network" list above the address field |
| `discovery` | `HostDiscovery` (the interface the screen sees), `NsdHostDiscovery` (NsdManager), `ServiceRecord`, `DiscoveredHosts` (one row per host, pure and unit-tested), `DiscoveredHost`, `LocalSubnets` (the phone's own IPv4 networks, pure) |
| `host` (in `:shared`) | `ServerAddress` (origin, default scheme, privacy class), `HostApi` (`/sharing/info` with the advertised TLS port and fingerprint, `/sharing/pair`, `/sharing/client`, whether an address serves the web client), `HostRequests` (one JSON call, upload or streamed reply, with the host's refusal as a `HostError`), `HostStream`, `HostTransport` (encrypted by default: the upgrade to the host's TLS listener), `TlsUpgrade` (the desktop client's upgrade rule as pure decisions), `HostConnections` (HTTP connections with the pinned trust; certificate capture), `HostError` |
| `store` (in `:shared`) | `CredentialStore` (AES-GCM key in the Android Keystore, ciphertext in private preferences), `AppSettings` (notification kinds by their wire name), `Session` |
| `link` (in `:shared`) | `SessionHandoff`: the sign-in as the phone hands it to the watch, and the two message paths |
| `watch` | `WatchSessionService` (answers the watch app asking for the sign-in), `WatchLink` (tells nearby watches after a sign-in or sign-out, and from Settings) |
| `events` | `EventService` (foreground service, type specialUse), `EventStreamClient`, `SseParser` and `SseFrame` (in `:shared`), `HostEvent`, `EventKind` (including `watch`, page watches), `StreamOutcome` (including a rejected certificate), `ReconnectPolicy`, `Backoff`, `NetworkWatcher`, `EventNotifier`, `BootReceiver` |
| `web` | `MainActivity` (web view, bar with Chat, Dashboard, Settings; the assist entry point), `HostWebViewClient`, `HostChromeClient` (file picker, microphone and camera), `WebSignIn`, `WebSignOut`, `DeepLinks`, `DownloadSaver`, `InPageDownloads`, `DownloadTickets`, `AppVisibility`, `PageCover`, `PageReadyBridge` |
| `settings` | `SettingsActivity`: host and user, notification kinds, battery exemption (offered, never forced), phone assistant state and Android's chooser, the watch, sign out |
| `tls` (in `:shared`) | `CertificateFingerprint`, `PinnedTrustManager` |

## How it works

- Sign-in: `/sharing/pair` with `{ apiKey }` (a `lumauser_` key, which is then the token) or `{ pin }` (a new
  paired-device token, label `Android: <maker> <model>`). `/sharing/client` says whether the host shares
  notifications and the Dashboard with this credential; it is read again on every start of the main screen.
- The web view is signed in without a credential in any URL: `WebSignIn` loads the host's `/robots.txt` (same
  origin, no sign-in needed), writes `luma.web.token` and `luma.web.host` to its localStorage, sets the
  `luma_share_token` cookie through the cookie manager, then opens the asked page. This works for PIN tokens too,
  which the web client's `?apiKey=` link would not.
- Loading cover: a native view over the web view (`pageCover` in `activity_main.xml`: the launcher mark on
  `bg_root`) hides the bootstrap page and the page loading behind it. `PageCover` decides when it comes down:
  - A chat page lifts it when the web client's `PairingGate` calls `window.LumaAndroidPage.ready()`
    (`PageReadyBridge`), once it has decided between the chat and the sign-in card. So a signed-in launch goes from
    the cover straight to the mounted chat.
  - A chat page from a host older than this signal (no `#boot-view`, asked with `evaluateJavascript`) lifts it when
    loaded.
  - Any other page lifts it when loaded.
  - A failed main-frame load lifts it at once, so the error shows.
  - `PageCover.LIMIT_MS` (10 s) lifts it whatever happens.

  The cover goes up again for every page load the bar or a notification starts.
- Back: on the chat page it first runs `window.LumaHandleBack()` (the web client's `MobileDrawer`), which closes an
  open chat-list drawer and answers true. Only otherwise does back go back in the web view's history, or leave.
- Notifications: `EventService` reads frames with `SseParser`, posts each `HostEvent` on its kind's channel through
  `EventNotifier` (grouped per kind with a summary; "Reply ready" is skipped while the chat is on screen) and keeps
  the last event id, which it sends as `Last-Event-ID` on reconnect. `ReconnectPolicy` and `Backoff`: 2 s doubling to
  5 minutes with 20 percent jitter, reset after a minute connected or on any event; reconnect at once when the
  default network changes; stop on 403 (not shared) and on 401 (signed out, the credential is wiped). Read timeout
  70 s against the host's 25 s heartbeat. `BootReceiver` starts it after boot and after an update when signed in and
  shared.
- Taps: `DeepLinks` maps the event path to the host URL (anything not a plain host path opens the chat). A chat
  link on an open chat page switches in place through the `luma-open-conversation` event.
- Downloads: http(s) through DownloadManager (bearer and cookie added on the host's own files); blob: and data:
  links (how the chat saves artifacts) are read by the page and saved by `InPageDownloads` into Downloads via
  MediaStore, capped at 64 MB. The bridge is visible to every frame, so it acts only on a call carrying a one-time
  ticket (`DownloadTickets`: 32 random bytes per download, embedded only in the script the app injects for that
  download, consumed once, five minutes to live); any other call, from an artifact frame for example, is ignored.
- Look: one dark theme from the app's design tokens (`core/llm-server/ui/css/tokens.css`, copied into
  `res/values/colors.xml`: `--bg-root` behind every screen, the bar and the system bars, `--text-primary` and
  `--text-secondary` for text, `--accent` for switches and dialog actions), sentence-case buttons, no light
  variant, so the native bar, Connect, Settings and dialogs sit seamlessly around the dark web app.
- Links to other sites open in the phone's browser; only the host's origin stays in the app.

## Watch

The Wear OS app ([WearApp](WearApp.md)) signs in with the phone's sign-in, so nothing is typed on a watch.

- `WatchSessionService` is a `WearableListenerService` for requests on `/luma/session`: it answers with the phone's
  `SessionHandoff` (address, credential, names, pinned certificate), or empty when the phone is signed out. Wear OS
  delivers such a request only from the same app with the same signature on a watch paired with this phone.
- `WatchLink.tellWatches` sends the hand-off (or an empty message after a sign-out) to each connected watch that is
  nearby, on `/luma/session/update`: after `ConnectActivity` signs in, after Settings signs out, and from the
  Settings button "Send the sign-in to my watch now", which says whether a watch was there.
- Messages, not data items, and nearby nodes only: the credential is not kept in the Data Layer or sent through its
  cloud relay. Without the Wearable services on the phone the calls fail quietly.
- The phone's notifications reach the watch the way any phone notification does (Wear OS bridges them); the watch
  app posts none of its own.

## Phone assistant

`MainActivity` also handles `android.intent.action.ASSIST` (category DEFAULT), which is what Android's assistant role
needs from an app without a VoiceInteractionService: the app is then listed under Settings, Apps, Default apps,
Digital assistant app, and once chosen the assist gesture (holding home or power, or a corner swipe) starts it.

- `DeepLinks.launchPath` maps the launch: the assist action opens `DeepLinks.VOICE_PATH` (`/?voice=1`), a
  notification its path, a plain launch nothing new.
- A cold start loads `/?voice=1`; the web client's [VoiceLaunch](../../core/network-sharing/webapp/public/js/web/VoiceLaunch.md)
  opens a new chat and starts the voice loop on the saved microphone, without the picker. A chat page already on
  screen gets the `luma-start-voice` window event instead of a reload (as a conversation link gets
  `luma-open-conversation`); a live loop is kept with its conversation.
- `onStop` sends `luma-stop-voice` to a chat page: Android hands a stopped app silence instead of the microphone, so
  the loop ends with the screen rather than listening to nothing.
- The microphone permission is asked the first time, through the web view's permission request (`HostChromeClient`).
  `mediaPlaybackRequiresUserGesture` is off, so the loop's audio starts without a tap.
- Settings shows whether the app holds `RoleManager.ROLE_ASSISTANT` and opens `Settings.ACTION_VOICE_INPUT_SETTINGS`
  (default apps as a fallback): Android offers no request dialog for the assistant role.
- Not built: showing over the lock screen (the chat would be readable without unlocking), a VoiceInteractionService
  (an overlay session instead of the full app) and hotword wake (system-only on Android).

## Hosts on this network

The connect screen lists LumaBrowser hosts found over mDNS above the manual address field, which is unchanged for
remote hosts. The host advertises `_lumabrowser._tcp` (`core/network-sharing/NetworkDiscovery.js`) on its sharing
API port with TXT `id`, `requiresPin`, `api`, `proto` and `tlsPort` (`host/HostAdvertiser.js`).

- `NsdHostDiscovery` browses that type with `NsdManager` and resolves each service (an info callback per service
  on Android 14 and later, which also reports address changes and loss; one resolve at a time before that).
  Callbacks are handed to the main thread.
- `DiscoveredHosts` turns services into rows: services with the same TXT `id` are one host, however many interfaces
  it advertises on and whatever "(2)" suffix Android adds; a host leaves when its last service is lost. Addresses
  are ordered with the one on the phone's own network first (`LocalSubnets`, built by `NearbyHosts` from the
  active network's link addresses): a computer advertises every adapter it has, Hyper-V and WSL ones included,
  and without this a real phone was offered `172.23.144.1` for a host at `192.168.4.56`. After that: home LAN
  IPv4 (10/8, 172.16/12, 192.168/16), then other IPv4 such as a Tailscale 100.64/10 address, then IPv6 with
  link-local last.
- In `NsdHostDiscovery` the outer handler for a found service is named `track`, not `onServiceFound`: inside
  the browse listener that name is the listener's own method, and calling it there re-posted itself for ever, so
  no host was ever listed (found on a real phone 2026-11-29; the emulator's network carries no mDNS).
- Tapping a row fills `http://<address>:<advert port>`; `HostTransport` then moves to the advertised TLS port and
  pins its certificate, exactly as for a typed address, and only the key or PIN is left to type.
- `NearbyHosts` shows a quiet line instead of rows: looking (while searching), none found (after six seconds),
  not on Wi-Fi or Ethernet, or discovery unavailable (a network that blocks it). Discovery starts when the screen
  shows and stops when it leaves.
- Permissions: none beyond INTERNET at target SDK 36. The platform does the multicast for NsdManager, and local
  network access is implicitly granted with INTERNET until an app targets Android 17 (API 37), which will need
  ACCESS_LOCAL_NETWORK or the NsdManager picker (developer.android.com "Local network permission", read
  2026-11-29). The docs say not to declare or request it before targeting 37.
- A host with no TLS listener: the advert's port is the sharing API port, which does not serve the web client, so
  the connect screen says the address does not serve the web app. A TXT `webPort` from the host would remove that
  case (not built: host change).

## Launcher and notification icons

- The art is in `:shared` (`mipmap-*/ic_launcher_foreground.png` and `ic_launcher_monochrome.png`,
  `drawable/ic_luma_mark.xml`), so the watch app uses the same.
- Launcher: an adaptive icon (`mipmap-anydpi-v26/ic_launcher.xml`) with the app's `--bg-root` as background, the
  LumaBrowser mark from `icon/icon.png` (the same file as the web client's `icon.png`, resampled into a 50 dp box of the 108 dp layer, inside the 66 dp safe zone, so circle and
  squircle masks never clip it) as foreground, and its white silhouette as the monochrome layer for themed icons.
  The old full-bleed PNG (a pale mark on transparent, which a launcher put on a white tile) is gone.
- Notification small icon (`drawable/ic_luma_mark.xml`): the same mark (frame, L and corner triangle on the
  1024 grid of `icon/icon.png`) as a white silhouette on transparent, which the status bar tints.

## Foreground service type

specialUse, with a `PROPERTY_SPECIAL_USE_FGS_SUBTYPE` explaining it. dataSync is capped at six hours a day for apps
targeting Android 15 and may not start from BOOT_COMPLETED; remoteMessaging is defined as moving text messages
between the user's devices; connectedDevice needs Bluetooth, USB or similar prerequisites. specialUse has no time
limit and may start at boot. Sources: developer.android.com "Foreground service types" and "Behavior changes:
Apps targeting Android 15" (read 2026-11-28).

## Transport security

Encrypted by default, with the same trust model as a LumaBrowser client pairing with a host
(`core/network-sharing/client/PeerTlsUpgrade.js` with `tls/ServerCertificateProbe.js` and `tls/PinnedTls.js`):

1. A typed address that is plain HTTP (a LAN address such as `192.168.1.20` defaults to it) is asked for
   `/sharing/info`, which advertises the host's TLS listener: `tls: { port, fingerprint256 }`.
2. `HostTransport` reads the certificate on that port without trusting it, checks it against the advertised
   fingerprint (`TlsUpgrade.matches`) and pins it, with no question to the user, as the desktop client does. A
   mismatch, or an advertised port that cannot be reached, fails closed with a clear message and no plain fallback.
3. Pairing and everything after it (web view, event stream, downloads) use `https://<host>:<tls port>`; the
   [TlsSharingServer](../../core/network-sharing/host/TlsSharingServer.md) serves the web client and the Dashboard
   mirror there while the web backend is on. `PinnedTrustManager` (native calls) and `onReceivedSslError` (web view)
   accept that one certificate and nothing else on that address.
4. Plain HTTP stays only for a host with no TLS listener (or too old to serve the web client on it): the connect
   screen then says the link is not private and needs a tick to go on.

Other cases: HTTPS with a certificate the phone trusts (system or user-installed CAs, a public URL behind a tunnel)
works as before; an HTTPS address the user typed whose certificate is self-signed shows its subject and fingerprint
and is pinned only after the user ticks "Trust this certificate".

A pinned certificate is enforced: when the host presents another one, the notification service stops with "The
host's certificate changed", the main screen shows a dialog (checked natively on every resume, and on a main-frame
TLS failure in the web view), and nothing is loaded from the other certificate. Settings shows the pinned SHA-256,
and the host shows its own under Settings, Sharing, Encrypted listener, so a user can compare them.

What TLS fixes: a pinned https origin is a secure context, so the web client's microphone and camera work (checked
on the emulator: `isSecureContext` true, `getUserMedia` granted). Over plain HTTP the page has no
`navigator.mediaDevices` at all, so voice input never worked over a LAN address.

First contact: the fingerprint is learned over plain HTTP, as on the desktop, so someone already in the middle on
that network at the first connection could advertise and present their own certificate and be pinned. The app
cannot detect that alone. After pairing the pin protects every later connection, a changed certificate is refused,
and the fingerprint is shown in the app's Settings to compare with the host's Settings (a manual check against
first-contact interception).

## Build

Needs a JDK 17 or newer in `JAVA_HOME` (Android Studio's `jbr` works) and the Android SDK, named in
`local.properties` (`sdk.dir=...`, git-ignored) or `ANDROID_HOME`.

- Debug, from `mobile/android`: `./gradlew testDebugUnitTest assembleDebug` (all three modules). Output:
  `app/build/outputs/apk/debug/app-debug.apk` (and the watch app's `wear/build/outputs/apk/debug/wear-debug.apk`), application id `com.lumabyte.luma.mobile.debug`, version 0.1.0
  (code 1), signed with the building machine's debug key.
- Release, from the repo root: `npm run build:android` ([AndroidAppBuilder](../../tools/mobile/AndroidAppBuilder.md)).
  Output: `dist/LumaBrowser-<version>.apk` (and the watch app's `dist/LumaBrowser-<version>-wear.apk`), application id `com.lumabyte.luma.mobile`, versionName the desktop
  app's version and versionCode derived from it (2.3.13 -> 20313), not debuggable (so no web view inspection).
  CI's `android` job runs the same command and the release job attaches the APK to the GitHub release.

The two builds have different application ids, so they install side by side and do not share a pairing.

Release signing: `app/build.gradle.kts` reads the keystore from the environment (`LUMA_ANDROID_KEYSTORE` a PKCS12
file's path, `LUMA_ANDROID_KEYSTORE_PASSWORD`, `LUMA_ANDROID_KEY_ALIAS`); without it the release APK is unsigned
(`-unsigned` in its name) and Android will not install it. Android only accepts an update signed with the key of
the installed app, so every release has to be signed with the same keystore: it is kept outside the repo, and CI
gets it from the `ANDROID_KEYSTORE` and `ANDROID_KEYSTORE_PASSWORD` secrets (see
[Packaging](../../tools/build/Packaging.md)). Signature scheme v2; no code shrinking (the app has no libraries to
shrink).
