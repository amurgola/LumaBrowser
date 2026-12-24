# ReadmeRenderer

`core/llm-server/ui/js/models/ReadmeRenderer.js`

Escape-first renderer for REMOTE, UNTRUSTED Hugging Face model cards shown in the privileged LLM tab. Recognised HTML (tables, headings, lists, links, emphasis, details) is rebuilt as our own markup and parked in a [ReadmeVault](ReadmeVault.md); everything else is escaped. Links are inert `.ms-link` spans with `data-href` (opened through `openExternal` by ModelSearch); images degrade to their alt text.

## Methods

- `ReadmeRenderer.render(source, { repoId } = {})` returns safe HTML, or `<div class="ms-dim">No model card.</div>`. With a `repoId`, relative links point at the repo's files; without one they show as plain text (see [ReadmeLinks](ReadmeLinks.md)).

## Order

1. The sentinel character is dropped from the card, line ends and leading tabs are normalised.
2. [ReadmeLiterals](ReadmeLiterals.md): fenced code, code spans and backslash escapes are vaulted, comments dropped.
3. [ReadmeHtml](ReadmeHtml.md): HTML becomes Markdown or vaulted markup.
4. [ReadmeBlocks](ReadmeBlocks.md): the block pass, with [ReadmeInline](ReadmeInline.md) for the text of each block.
5. The vault puts the markup back.

## Safety contract

The output only holds `p`, `h1` to `h6`, `ul`, `ol`, `li`, `table`, `thead`, `tbody`, `tr`, `th`, `td`, `pre`, `code`, `strong`, `em`, `del`, `blockquote`, `hr`, `br`, `span.ms-link`, `div.ms-dim`, `details` and `summary`, with no attribute other than `class`, `data-href`, `colspan`, `rowspan` and `start`. The "hostile cards" tests pin this list, and that inputs built to stall a pattern finish quickly: a new pattern must not rescan the rest of the card from every start.

## Globals

None.
