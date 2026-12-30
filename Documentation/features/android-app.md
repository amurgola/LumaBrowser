# Android app

LumaBrowser for Android puts your own LumaBrowser on your phone: the chat you already use in the browser, the
Dashboard (with the Hub's inbox, tasks and settings), and real Android notifications when something on your computer
needs you. It talks only to your computer: no cloud push, no tracking. With a Wear OS watch you can also talk to
your computer from your wrist ([On your watch](#on-your-watch)).

## What you need

- LumaBrowser on your computer with Network Sharing on and its web app on (Settings, Sharing). See
  [sharing](sharing.md).
- An address your phone can reach: the web app's public HTTPS address if you set one up (best), or the computer's
  local address such as `192.168.1.20` or `192.168.1.20:8080` while you are on the same network.
- A named user with an access key (Settings, Sharing, Users) or the host PIN.

## Give your phone notifications, the Dashboard and your chats

All three are off by default because they carry your private mail, chat and alerts, and the Dashboard and the
chats can be changed from the phone.

1. Settings, Sharing, Users: add yourself as a user (or pick your existing user).
2. In that user's permissions set **Notifications**, **Dashboard and settings** and **Conversations** to Allow.
3. Leave the master switches under "What to share" off, so friends you share chat with do not get them.

With **Conversations** the phone's chat is your computer's chat: the same conversations on both, kept in step while
both are open (see [sharing](sharing.md)). Without it the phone keeps its own chats, as before.

## Install and connect

1. Download `LumaBrowser-<version>.apk` from the LumaBrowser release page on GitHub onto the phone and open it
   (allow installing from that source when Android asks), or with USB debugging on:
   `adb install LumaBrowser-<version>.apk`. To update later, install the newer APK the same way: it replaces the
   app and keeps your connection.
2. Open LumaBrowser on the phone. On the same Wi-Fi as your computer, it appears under "On this network": tap it,
   enter your access key (or the PIN) and tap Connect. Elsewhere, type its address under "Or type an address".
   - Given a local address such as `192.168.1.20`, the app uses your computer's encrypted connection by itself, the
     same one another LumaBrowser uses when it pairs, and remembers its certificate. App Settings shows that
     certificate's fingerprint; your computer shows its own under Settings, Sharing, Encrypted listener, so you can
     compare them once.
   - Only when your computer offers no encrypted connection does the app say the link is not private (anyone on that
     network could read your chats and key) and ask you to tick "connect anyway".
   - If an HTTPS address uses a self-signed certificate, the app shows its fingerprint; tick "Trust this
     certificate" only when it matches what your host shows, and connect again.
   - If your computer later presents a different certificate, the app refuses it and says so. Sign out and connect
     again only if you changed it yourself.
3. Allow notifications when Android asks.

## Using it

- The bar at the top switches between **Chat** and **Dashboard** (shown only when your computer shares it) and opens
  the app's **Settings**.
- The app opens on the LumaBrowser mark and goes straight to your chat once it is ready. You do not see the sign-in
  card unless the key no longer works.
- The chat list opens over the chat as a drawer from the button at the top left. Closed, it is off the screen, so
  the chat has the whole width. It starts closed every time you open the app. Tapping outside it, opening a chat, starting a new one or pressing Back closes it.
- Notifications come in per kind: web notifications from your tabs, Hub alerts (an account signed out, a task
  tracker refusing a change), Hub items, approvals an agent is waiting for, page watches, app notices (a new device
  paired, a tab asking for you, desktop integration messages: whatever your computer shows as a notification) and
  "Reply ready" when a chat reply finishes while the app is in the background. Tap one to open its page.
- A quiet ongoing notification says whether the connection is up. Android requires it for an app that stays
  connected.
- In the app's Settings you can switch kinds off, open Android's notification settings for finer control, and
  allow running in the background. Without that exemption Android may hold notifications back while the phone
  sleeps.
- Changing settings on your computer from the phone happens on the Dashboard: the Hub's settings panel, and running,
  pausing or deleting scheduled updates. Writing or changing an update's instructions, approvals and anything that
  opens a tab on the computer still have to be done at the computer.
- Sign out removes the key from the phone. Tick "Also delete the chats kept on this phone" to remove the web chat's
  conversations too. Chats kept on your computer (with Conversations allowed) stay there.

## Limits

- Notifications arrive while the phone keeps its connection. In deep sleep without the battery exemption they can
  be late.
- Voice input needs the encrypted connection: over plain HTTP the page is not allowed to use the microphone.

## Use it as your phone's assistant

The app can be Android's digital assistant, so the assist gesture (hold the home or power button, or swipe up from a
bottom corner, depending on the phone) opens a new chat and starts a voice conversation straight away: speak, hear
the answer, and keep talking until you leave the app.

1. On your computer, set up voice conversation once (the microphone button in the chat installs the speech engines),
   Voice is shared with your phone unless you switched it off for your user.
2. In the app's Settings, under Phone assistant, tap **Choose the assistant app** and pick LumaBrowser under
   "Digital assistant app".
3. Use the gesture. The first time, allow the microphone when Android asks.

It does not open over the lock screen (unlock first), and there is no wake word: Android keeps that for its own
assistant.
- Chat background tasks show nothing on the desktop when they finish, so the phone gets nothing for them either.
- A reply that is being written at the computer, or on another phone, shows on the phone once it is finished, not
  word by word.
- The first connection to a local address learns the certificate over the network; someone already intercepting
  that network at that moment could slip in their own. Comparing the fingerprints once rules that out.

## On your watch

LumaBrowser for Wear OS is a voice conversation with your computer on your wrist: speak, hear the answer from the
watch (or the headphones connected to it), and keep talking. Speech is recognised, answered and spoken by your
computer; the watch only listens and plays.

What you need: the phone app signed in as above, voice conversation set up on your computer (the microphone button
in its chat, once), and the watch on Wi-Fi it knows when your computer is only reachable on your home network.

1. Install `LumaBrowser-<version>-wear.apk` from the same release as the phone app. A watch app from outside
   Google Play is installed from a computer with adb: on the watch turn on Developer options (Settings, System,
   About, tap the build number seven times), then Developer options, Wireless debugging, Pair new device, and on
   the computer `adb pair`, `adb connect` and `adb install -r LumaBrowser-<version>-wear.apk` with the addresses the
   watch shows.
2. Open LumaBrowser on the watch. It asks your phone for the sign-in and connects by itself; nothing is typed on
   the watch. If it says the phone was not found, open the phone app's Settings and tap "Send the sign-in to my
   watch now".
3. Allow the microphone, and notifications (they let a conversation stay on your wrist, below).

Using it:

- Opening the app starts listening at once. A tick on the wrist means "go ahead"; another means you were heard.
- Tap the screen to interrupt an answer. Talking over an answer that is being spoken does not interrupt it (the
  watch would hear its own loudspeaker); talking while it is still thinking does.
- **Raise to talk**: lower your wrist and the conversation rests with the microphone off; an answer under way is
  still finished and spoken. Raise your wrist and it is listening again, with no tap. A conversation left resting
  for three minutes ends and the watch goes back to its face. Pixel Watch's own raise to talk from the watch face
  belongs to Google's assistant and cannot be given to another app.
- Swipe right for the list: your recent chats (tap one to read it, and the microphone to continue it by voice) and
  Settings. Chats appear here, and what you say on the watch is kept on your computer, when **Conversations** is
  allowed for your user; otherwise a watch conversation lasts until you leave it.
- Add the **Talk** tile, or the LumaBrowser complication on your watch face, for one tap to a new conversation.
- If your watch lets you choose its digital assistant app (Settings, Apps, Default apps), LumaBrowser is offered
  there, and the assistant button then starts a conversation.
- Signing out in the phone app signs the watch out too. Disconnect in the watch's Settings forgets it on the watch
  only.

How the sign-in gets to the watch: the phone app hands it over through Wear OS's own phone to watch link, directly
between the two devices while they are connected. That link is part of Google Play services, and it is the only
thing either app uses from Google.

Technical details: [mobile/android/AndroidApp](../mobile/android/AndroidApp.md) and
[mobile/android/WearApp](../mobile/android/WearApp.md).
