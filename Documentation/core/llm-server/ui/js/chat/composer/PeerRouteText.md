# PeerRouteText

`core/llm-server/ui/js/chat/composer/PeerRouteText.js`

The words the chat uses for where a paired computer's model runs and whether the connection to it is encrypted, from
a route `{ place, encrypted }` ([PeerRoute](../../../../../shared/net/PeerRoute.md)). The owner asked for this in
place of the word "shared": local machine, on the network, or over the internet, and whether the connection is
encrypted, worded so it is clear without being alarming.

## Methods

All static.

- `chip(route)`: the short text beside the computer's name in the model picker: "This computer",
  "Your network · encrypted", "Your network · not encrypted", "Internet · encrypted", "Internet · not encrypted".
  A model on this computer gets no word on encryption, since nothing leaves it. '' for no or an unknown route.
- `tone(route)`: the chip's class: '' when nothing is exposed, `warn` for an open connection inside the network,
  `bad` for one across the internet.
- `tip(route, name)`: the chip's tooltip in one or two plain sentences, naming who could read an open connection
  ("someone else on the same network", "anyone between this computer and it").
- `sentence(route, name)`: what follows the model's name on the landing's status line: " runs on AI PC, on your
  network. The connection is encrypted." A model on this computer ends "Nothing you type leaves it.", like a local one.
