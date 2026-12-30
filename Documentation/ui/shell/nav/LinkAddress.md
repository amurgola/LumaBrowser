# LinkAddress

`ui/shell/nav/LinkAddress.js`

A link's address as the bottom rail shows it ([LinkTargetBar](LinkTargetBar.md)), in three parts:
`LinkAddress.partsOf(url)` returns `{ lead, host, rest }` (`https://`, `example.com:8080`, `/path?query#hash`).

- The host is shown as the address bar shows it, punycode included. A user name before it
  (`https://bank.com@evil.com`) is left out, since it reads as the host.
- In the rest, percent-encoded letters of other scripts are decoded. Encoded ASCII (`%20`, `%2F`), bytes that are not
  UTF-8, and invisible, space and direction-changing characters stay encoded.
- An address without a host (`javascript:`, `data:`, `mailto:`, a file) is all `rest`. `rest` is at most
  `MAX_REST` (1000) characters.
- A files page link reads as its folder's path (`ui/shell/omnibox/FilePathAddress.js`), as in the address bar.
