# Sharing

## Network Sharing

Share your models, image, video and voice generation, agents and (opt-in) GPUs
with your other devices.

- PIN pairing, mDNS discovery and pinned TLS.
- Users: give a person or a group their own access key under **Settings >
  Sharing > Users**. They sign in with it instead of the PIN, on the web app or
  in another LumaBrowser (paste it where the PIN goes). Each user gets your
  sharing settings unless you override them under **Permissions**: any toggle
  set to Allow or Block, and their own list of chat models, image models and
  chat tools.
- A paired LumaBrowser can chat on this computer's models and render images
  and video clips on its image and video models. The host keeps nothing.
- A host's helper model is listed too, so a client can use it for bookkeeping
  while its main model runs elsewhere.

## Web app

An optional web app (PWA) for phones and tablets on your network.

**Copy link** on a user gives a login link (the web address with
`?apiKey=<key>`) that signs them straight in. The key is in the link, so treat
the link like a password: anyone who has it signs in as that user. Press **New
key** to cut off an old link.

Two more switches under "What to share" are off by default: **Notifications** (this computer's alerts and finished
web chat replies, sent to signed-in phones and browsers) and **Dashboard and settings** (the Dashboard, with the
Hub, in the web app and on a phone, including changing Hub settings and running or pausing scheduled updates here). Both carry your
private mail and chat, so allow them for your own user under Users rather than for everyone. The
[Android app](android-app.md) uses both.

A third switch, **Conversations**, is off by default too. With it, the web app and the Android app show this
computer's own chats and keep them in step both ways without a reload:

- Chats you started at the computer appear on the phone, and chats started on the phone are kept on the computer
  and appear in its chat sidebar with their messages. Renaming, pinning, archiving and deleting on either side
  follow on the other.
- A reply asked for on the phone is written on the computer. If the phone loses its connection the reply keeps
  going there and is in the chat when the phone comes back.
- The phone can continue plain chats and agent chats. Chats in other modes (Code, Game, Roleplay) can be read on
  the phone but continued only at the computer, because those modes use tools a phone does not get. A phone still
  gets only its user's chat tools, as before.
- Chats kept on the phone from before stay there and keep working; the chat list marks them "This device". Nothing
  is moved or deleted.
- A user without the switch (a PIN guest, a friend with an access key) keeps its chats on its own device and never
  sees yours.

Like the other two, allow it for your own user under Users rather than for everyone.

Sharing also runs an encrypted listener (port 3443 by default) with this computer's own certificate. Paired
LumaBrowsers and the Android app find it by themselves and remember its certificate; while the web app is on it
serves the web app too. Settings, Sharing, Encrypted listener shows its port and certificate fingerprint for
comparing with what a device remembered.

## Tab Share

Share a live tab by link. Viewers can watch or take control. A window tab is
an ordinary tab, so a desktop window can be shared the same way.

With an interact link a visitor can press **Fit to my window** to size the tab
to their own window, so a site opened from a phone lays out for the phone.
Nothing is resized until someone presses it, and one visitor holds the size at
a time (the last to press it), which matters when several people share one tab.
Only the page is resized, never the LumaBrowser window, and it goes back when
that visitor presses Fit again or leaves. The page can shrink to a smaller
screen but does not grow past your own tab area. For a window tab the app's
window is resized to fit and put back afterwards.

## Security

Keep the API, WebDriver and CDP ports on localhost (the default) unless you
mean to share them, and set an API key in **Settings > API & MCP** before you
expose the REST API beyond localhost.

- Without an API key, the REST API answers local programs and LumaBrowser's own
  pages only. A web page on any other origin, another port on this computer
  included, needs a key, and so does anything that reaches the API through a
  reverse proxy or tunnel.
- WebDriver and CDP need an API key as soon as they listen on anything but
  localhost.
- A device paired through Network Sharing gets the built-in chat tools
  (browsing, artifacts, images, video, music, web search, your knowledge base).
  Extension tools, connected MCP servers and outbound webhooks are off for
  shared chats until you tick them under **Settings > Sharing**, and a tool you
  switched off for your own chat is never shared. The terminal is never shared.
- An agent working for a paired device can browse the web and other machines on
  your network, but not this computer itself: no local files, no LumaBrowser
  internal pages, and nothing on this computer's own addresses.
- New pairing PINs are 6 to 8 digits, and repeated wrong PINs lock pairing for
  everyone for a while.
