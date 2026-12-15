# ContactChannels

`extensions/personal-hub/assistant/reply/ContactChannels.js`

What a merged contact can be reached on, from every identity the Hub has gathered for that person: the thread they wrote in (always), mail when one of their identities is an address, and a text when they have a Google Messages identity (app `messages`) or a handle that is a phone number (at least seven digits). The person's page offers only these; the mail and text routes take the address or the name to look for from here. Most recently seen first.

## Construction

`constructor({ contacts })`: the Hub's ContactService (`get(id)`).

## Methods

- `available(contactId)` -> `[{ channel, via }]` in ReplyChannel order.
- `everSeen(contactId)` -> whether the person has any identity at all. A person the user added by name (a hand-off to someone who never wrote) has none, so there is nowhere to write.
- `addresses(contactId)` -> mail addresses, lower case, each once.
- `textNames(contactId)` -> the Messages conversation names, then phone numbers.
- `static isPhone(handle)`
