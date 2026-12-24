# ReadmeVault

`core/llm-server/ui/js/models/ReadmeVault.js`

Holds pre-built safe markup behind sentinel tokens (NUL, "I" or "B" and an index, NUL). A token has no `<`, `>` or `&`, so it passes the escape step untouched.

## Methods

- `ReadmeVault.sanitize(source)` drops NUL from the card, so remote text can never spell a token.
- `stash(html, plain)` vaults inline markup; `plain` is the text it stands for when it ends up in a link target (`toPlain(text)`). `stashBlock(html)` vaults a block that stands on its own line.
- `ReadmeVault.BREAK` is the token of a line break.
- `restore(html)` swaps tokens back, also those inside vaulted markup; `ReadmeVault.isTokenLine(line)` is true for a block token.

## Globals

None.
