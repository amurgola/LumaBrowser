# Wear OS app

`mobile/android/wear/` (Kotlin, Compose for Wear OS Material 3, compileSdk and targetSdk 36, minSdk 30), with
`mobile/android/shared/` for what it has in common with the phone app ([AndroidApp](AndroidApp.md))

A voice conversation with the user's own LumaBrowser host from the wrist, and its recent chats to read. A watch has
no web view, so unlike the phone app this is a native client of the host's Network Sharing: it captures and plays
audio, and the host does the speech recognition, the thinking and the text to speech (the same `/sharing` routes the
web chat's voice mode uses). Using it is described in [features/android-app](../../features/android-app.md).

## Modules

| Module | Holds |
|---|---|
| `:shared` (Android library, no runtime libraries) | package `com.lumabyte.luma.mobile`: `host` (`ServerAddress`, `HostApi`, `HostRequests`, `HostStream`, `HostConnections`, `HostTransport`, `TlsUpgrade`, `HostError`), `tls` (`CertificateFingerprint`, `PinnedTrustManager`), `store` (`Session`, `AppSettings`, `CredentialStore`), `events` (`SseParser`, `SseFrame`), `link` (`SessionHandoff`); the launcher art and the mark (`ic_luma_mark`) |
| `:wear` (application) | package `com.lumabyte.luma.wear`, below |
| `:app` | the phone app; its `watch` package is the phone's half of the sign-in hand-off |

`:wear` has the phone app's application id (`com.lumabyte.luma.mobile`, `.debug` on debug builds) and signing key.
That is what the Wearable Data Layer requires for the two to talk.

## Packages (`com.lumabyte.luma.wear`)

| Package | Classes |
|---|---|
| (root) | `WatchApplication` (the stored sign-in, the app's switches, a scope that outlives screens, where microphones come from, the sign-in change counter), `WatchPrefs` |
| `voice` | `VoiceSession` (the conversation loop), `VoicePhase`, `VoiceView`, `VoiceActivityDetector`, `WavEncoder`, `SpeechText`, `SpeechStreamChunker`, `HeardText`, the seams `Microphone`, `Speaker`, `VoiceHost` and their real forms `MicCapture` (AudioRecord), `SpeechOutput` with `PcmPlayer` (AudioTrack), `HostVoice`; `MicrophoneUnavailable` |
| `chat` | `ChatThread` (the conversation a session talks in), `ChatTurnRequest`, `ChatStreamFrames`, `ChatStreamEvent`, `ReplyText`, `ChatModel`, `ChatMessage`, `ConversationSummary` |
| `host` | `HostAccess`, `VoiceApi`, `ChatApi`, `ConversationApi`, `StreamLines`, `SynthesisFrames`, `SynthesisEvent`, `VoiceReadiness` |
| `link` | `PhoneLink`, `PhoneAnswer`, `SessionUpdateService` (the watch's half of the sign-in hand-off) |
| `network` | `WifiLink` |
| `presence` | `ConversationPresence` (the ongoing activity) |
| `ui` | `WatchActivity`, `WatchApp` (navigation), `VoiceScreen` + `VoiceViewModel`, `HomeScreen` + `HomeViewModel`, `ConversationScreen` + `ConversationViewModel`, `ConnectScreen` + `ConnectViewModel`, `SettingsScreen`, `MicrophoneGate`, `Orb`, `LumaTheme`, `Loadable` |
| `tile`, `complication` | `TalkTileService`, `TalkComplicationService` |
| `debug` (debug builds only) | `DebugSignInReceiver`, `ToneMicrophone` |

## The voice conversation

`VoiceSession` is the loop, with every field touched from one coroutine at a time (its scope runs on a dispatcher
limited to one). Phases: connecting, listening, hearing, thinking, speaking, paused, unavailable.

1. Start: `GET /sharing/voice/status` says whether voice is shared with this sign-in and both engines are ready
   (else the screen shows why and stays there), `POST /sharing/voice/prewarm` loads them, the microphone opens.
2. `MicCapture` delivers 16 kHz mono PCM16 frames of 2048 samples. `VoiceActivityDetector` is a port of the web
   chat's detector with the same numbers: an adaptive noise floor, two voiced frames to start, 800 ms of quiet to
   end, a one second pre-roll, thirty seconds at most.
3. The utterance goes to `POST /sharing/voice/transcribe` as a WAV file. `HeardText` drops what is not speech (one
   word, or annotations only), as the web loop does.
4. The words go to `POST /sharing/llm/v1/chat/completions` as a streamed turn with the web chat's flags (`agent`,
   `luma_voice`, so tools are on and the reply is written for the ear). `ChatStreamFrames` reads the stream: answer
   text, `rollback`, the `meta` frame of a host conversation, the closing `[DONE]`.
5. `SpeechStreamChunker` and `SpeechText` (ports of the web chat's) cut the reply into sentences as it arrives.
   `SpeechOutput` has the host voice each one (`POST /sharing/voice/synthesize`, one request per sentence, read as
   lines by `SynthesisFrames`) and `PcmPlayer` plays the PCM at the engine's own rate with a 120 ms breath between
   sentences. Synthesis runs ahead of playback. When everything has been played the session listens again.

Interrupting: a tap stops the answer at any point, here and on the host (`POST /sharing/llm/v1/chat/abort` with the
turn's `X-Luma-Turn-Id`). Clear speech (the detector's stricter rule: three of five frames at twice the threshold)
interrupts an answer that is still being worked on. While the answer is spoken the microphone is not listened to:
the watch's loudspeaker sits beside its microphone and no echo cancelling has been verified on the hardware.

Whose conversation it is (`ChatThread`): when the host shares its conversations with the sign-in
(`/sharing/client`, read on every start), a turn is a host conversation turn (`luma_host_conversation`): the host
stores it and reads its own history, a new conversation is created by the first turn and titled by the host
afterwards (`autotitle`), and an existing one is continued on the model it already uses when that is still shared
(`ChatModel.pick`: the conversation's model, else the one loaded on the host, else the first). Otherwise the
exchange lives on the watch for as long as the session does and is sent with each turn.

Leaving the screen quiets the answer without stopping it on the host, so a host conversation still gets its reply.

## Raising the wrist

Pixel Watch's own "Raise to talk" starts Google's assistant only: Wear OS has no public gesture, intent or sensor
an app can use to be started by a wrist raise (checked against Google's help and the Wear OS 6 and 7 developer
pages, 2026-12-30). What the app does instead works inside an open conversation:

- When the wrist goes down the watch enters ambient mode. On Wear OS 6 and later an app targeting API 36 stays on
  top and resumed in ambient, so `VoiceScreen` follows `rememberAmbientModeManager()`: ambient closes the microphone
  and rests the session (`PAUSED`, "Raise to talk", an outline instead of the orb), and leaving ambient listens again
  at once, with a tick on the wrist. An answer under way when the wrist drops is still finished and spoken.
- `ConversationPresence` marks the open conversation as an ongoing activity (`androidx.wear:wear-ongoing`), which is
  what stops Wear OS from returning to the watch face while it rests, and puts it on the watch face and in the
  recent apps. It needs the notification permission, asked together with the microphone.
- A conversation that has rested for three minutes is over: the next ambient tick (about once a minute) or the next
  wrist raise closes the app, and the watch shows its face again.
- The screen is kept on while the user or the assistant has the floor, and for twenty seconds after the assistant
  stops talking, so the watch does not doze off in the middle of an exchange.

Not built: starting from the watch face by a wrist raise (not possible, above), and Wear OS 7's one-handed gestures
(double pinch), which need Wear Compose 1.7 and compileSdk 37.

## Other ways in

- The launcher opens straight into a new voice conversation (Settings, "Listen when the app opens" switches that to
  the list).
- `TalkTileService`: a tile with a Talk button. `TalkComplicationService`: the mark (and "Talk" where the slot
  shows text) for a watch face. Both open the activity asking for a conversation (the `Talk` alias, `ACTION_TALK`).
- The `Assistant` activity alias handles `android.intent.action.ASSIST` and `VOICE_ASSIST`, which is what the
  assistant role asks of an app without a VoiceInteractionService. On the Wear OS 7.1 emulator the system accepted
  the app for the role and the assist action opened it listening. Whether a Pixel Watch offers a choice of
  assistant app, and starts it from the side button, is not confirmed.

## Signing in

Nothing is typed on the watch. `PhoneLink` asks the phone app for its sign-in over the Wearable Data Layer
(`MessageClient.sendRequest` on `/luma/session`), the phone's `WatchSessionService` answers with a
`SessionHandoff` (address, credential, names, pinned certificate), and the watch stores it as the phone does
(`CredentialStore`: an AES-GCM key in the Android Keystore). The phone also tells the watch after a sign-in or a
sign-out (`WatchLink`, a message on `/luma/session/update` received by `SessionUpdateService`), so signing out on
the phone signs the watch out. Disconnect in the watch's Settings forgets the sign-in on the watch only.

- Wear OS delivers Data Layer messages only between the same app with the same signature on the user's own paired
  devices. Only nodes that are directly connected (`isNearby`) are asked or told, and a message is used rather than
  a data item, so the credential is not stored in the Data Layer or sent through its cloud relay.
- This is the project's one use of Google Play services (`play-services-wearable`, in `:app` and `:wear`). On a
  phone without it the calls fail quietly and nothing else changes.
- A sign-in the host no longer accepts (401) is dropped, and the app goes back to asking the phone.
- `com.google.android.wearable.standalone` is false: the sign-in comes from the phone app. After that the watch
  reaches the host by itself.

## Reaching the host

- The same transport rules and pinned certificate as the phone, from `:shared`.
- `WifiLink`: while a conversation runs and the watch's own route goes through the phone over Bluetooth, the app
  requests Wi-Fi and binds its connections to it. For a host on the home network it waits up to eight seconds for
  it, because Pixel Watches are reported not to reach home-network addresses through the phone since late 2026 and
  the Bluetooth link is too slow for speech audio in any case. Only saved Wi-Fi networks are used; with none in
  range the app carries on over what the watch has.

## Screens

One activity, Compose for Wear OS (`AppScaffold`, `ScreenScaffold`, `TransformingLazyColumn`, `EdgeButton`,
`SwipeDismissableNavHost`).

- Voice: the orb, the state in a word and the words (what was heard, then the answer as plain text, following the
  newest line), with "Tap to interrupt" at the foot while an answer is worked on or spoken.
- Home: the host's recent conversations (when it shares them), Settings, and the Talk button at the bottom edge.
- Conversation: the last thirty messages as plain text (`SpeechText.readable`: markup, code and reasoning left out),
  with Talk to continue it by voice when its mode allows a reply from a device.
- Connect: shown while there is no sign-in. Settings: the connection, the listen-on-open switch, Disconnect.

## Look

The watch follows [DesignSystem](../../ui/DesignSystem.md) like every other surface; `LumaTheme` and `LumaType` are
its tokens on the wrist, and the Wear components are given the app's shapes and colours instead of their own.

- Surfaces: the navy root (`--bg-root`) behind every screen and the splash, not Wear's usual black. Rows are level 1
  cards (`LumaRow`: `--bg-surface`, a `--border-soft` hairline, the 12 dp panel radius); a row that is an action
  rather than a thing (Settings, Disconnect) takes the secondary button's fill (`--bg-surface-2`). No pills except
  the switch (`ToggleRow`), no gradients, no shadows.
- Accent: only the one primary action of a screen (the Talk edge button, "Ask the phone again", Allow) with
  `--on-accent` on it, and the "on" of the switch. The tile uses the same pair.
- The orb is the web chat's live stage orb (`LiveStage`, `VoiceStyles`): a flat disc at 56% of its box and a
  blurred halo, both swelling with the level (the same gain, and the same rise at once and slow fall). Its colour
  is the state: the accent while the user has the floor, `--text-secondary` and breathing while the answer is
  worked on, `--success` while it is spoken. Resting it is an outline in `--text-muted`.
- Text: the platform font; the desktop scale one step larger for the wrist (12, 13, 14, 16, 20 sp); weights 400,
  500 and 600. The state of the conversation is the one line in primary text; the words under it are secondary, as
  on the live stage.
- A conversation is drawn as the chat draws it: the user's messages in raised bubbles (`--bg-surface-2`, the 8 dp
  row radius) on the right, answers as plain text.
- Notices are a tint and words (`Callout`): `--danger-dim` for an answer that failed, the neutral raised surface for
  a condition such as voice not being set up.
- Icons: the chat's own stroked microphone (`ChatIcons.mic`) and the LumaBrowser mark, never tinted with the accent.
- The tile is drawn by the system on its own black; only its colours are the app's.

## Build and install

- From `mobile/android`: `./gradlew testDebugUnitTest assembleDebug` builds
  `wear/build/outputs/apk/debug/wear-debug.apk`. `npm run build:android` builds the release
  `dist/LumaBrowser-<version>-wear.apk` beside the phone APK ([AndroidAppBuilder](../../tools/mobile/AndroidAppBuilder.md)).
  No code shrinking yet: the release APK is about 30 MB.
- A watch app outside Google Play is installed with adb: on the watch enable Developer options (Settings, System,
  About, tap the build number seven times), then Developer options, Wireless debugging, Pair new device;
  `adb pair <ip>:<pairing port>`, `adb connect <ip>:<port>`, `adb -s <ip>:<port> install -r LumaBrowser-<version>-wear.apk`.
  The phone must run the phone APK of the same build type (both release, or both debug), or the hand-off cannot work.
- Library versions are the newest that build against compileSdk 36: Wear Compose 1.6.2, Compose BOM 2026.06.01,
  lifecycle 2.10.0. The Compose compiler plugin is the one for the Kotlin the Android Gradle plugin bundles (2.2.10).

## Tests and checks

- JVM unit tests under `wear/src/test`: `VoiceSession` (with fake microphone, speaker and host: the loop, the wrist,
  interrupting, failures), `VoiceActivityDetector`, `SpeechText`, `SpeechStreamChunker`, `WavEncoder`, `HeardText`,
  `SynthesisFrames`, `ChatStreamFrames`, `ChatTurnRequest`, `ChatModel`, `ReplyText`; under `shared/src/test`:
  `SessionHandoff` and the tests that moved with their classes.
- Emulator: debug builds have `DebugSignInReceiver` for a watch emulator with no paired phone
  (`adb shell am broadcast -n com.lumabyte.luma.mobile.debug/com.lumabyte.luma.wear.debug.DebugSignInReceiver --es
  address <host> --es secret <key or PIN>`), and `--el toneMicrophone 6000` swaps in `ToneMicrophone`, since an
  emulator's microphone is silent. Run on 2026-12-30 on the Wear OS 6.0 and 7.1 emulators against a test host with
  stand-in speech engines: sign-in over the pinned TLS listener, a whole turn, a kept conversation read, continued
  and titled, resting and waking, the tile and the assist action.
- Not run on a real watch: the hand-off from a real phone, real audio in and out, the ongoing activity over a real
  ambient timeout, Wi-Fi being brought up, and the side button.
