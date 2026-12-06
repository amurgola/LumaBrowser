# VoiceLaunch

`core/network-sharing/webapp/public/js/web/VoiceLaunch.js`

Starts the voice conversation from outside the chat, for the Android app as the phone's digital assistant.
`/?voice=1` (what the app opens on the assist gesture) is taken out of the address at boot by
[WebApp](WebApp.md)`.boot`, which installs this after the chat has mounted; the chat then opens a new conversation
and listens at once on the saved microphone, without the picker (`ChatMode.startVoiceConversation`). A page that is
already open gets the `luma-start-voice` window event instead of a reload, and `luma-stop-voice` when the app leaves
the screen (Android gives a stopped app silence instead of the microphone).

## Methods

- `take(win)`: true when the address carries `voice`; the parameter is removed with `history.replaceState`.
- `install(win, chatMode, requested)`: listens for `luma-start-voice` and `luma-stop-voice`; starts at once when
  `requested`. Resolves true when the loop went live.
- `start(chatMode)`: `chatMode.startVoiceConversation()`; false when the chat is not mounted (the sign-in card) or
  the loop did not start (engines not set up on the host: the setup panel says so).
