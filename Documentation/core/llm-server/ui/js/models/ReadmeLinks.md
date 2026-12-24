# ReadmeLinks

`core/llm-server/ui/js/models/ReadmeLinks.js`

Turns the link targets of a model card into inert `.ms-link` spans for the README renderer.

## Methods

- `new ReadmeLinks(vault, repoId).link(target, labelHtml)` returns the vaulted span, just the label when the target is not allowed, or `''` for an empty label. `labelHtml` must already be safe markup.

| Target | Result |
|---|---|
| `http://`, `https://` | kept |
| `./a/b.csv`, `LICENSE` | `https://huggingface.co/<repoId>/blob/main/...` |
| `/owner/repo` | `https://huggingface.co/owner/repo`, as on the card's own page |
| `#anchor`, `//host`, any other scheme, backslash paths, a path climbing out with `..` | label only |
| any relative target without a valid `repoId` | label only |

## Globals

None.
