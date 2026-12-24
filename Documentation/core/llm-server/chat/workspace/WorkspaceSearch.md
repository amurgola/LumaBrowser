# WorkspaceSearch

`core/llm-server/chat/workspace/WorkspaceSearch.js`

Project-wide lookups for the Code view: every file of a conversation's folder
(quick open) and a text search across them (find in files). Both go through
the coding agent's [CodeSearch](../../../shell/CodeSearch.md), so the editor
skips what the agent skips: vendored folders (`node_modules`, `.git`, build
output) and whatever `.gitignore` names. Content search uses the packaged
ripgrep when there is one.

## Methods

- `new WorkspaceSearch({ workspaceFiles, codeSearch = new CodeSearch() })`;
  `workspaceFiles` needs `resolveRoot(conversationId)`
  ([WorkspaceFiles](../WorkspaceFiles.md)).
- `files(conversationId)`: `{ success, files, truncated }`, root-relative
  paths, sorted, at most `MAX_FILES` (20,000).
- `grep(conversationId, query)` with `query: { text, regex?, matchCase?,
  wholeWord? }`: `{ success, matches, truncated }`, at most `MAX_MATCHES`
  (500). A match is `{ path, line, column, text, matchStart, matchLength }`:
  `column` is where the match starts in the file's line (1-based, 0 when it
  could not be placed); `text` is the line without its indentation, cut to
  `MAX_LINE_CHARS` (240) around the match; `matchStart` and `matchLength`
  place the match inside `text` (`-1` and `0` when not placed).
- `WorkspaceSearch.patternOf(query)`: the regular expression source a query
  stands for. Plain text is escaped (matched literally); `wholeWord` wraps it
  in word boundaries.

Both methods throw for a conversation without a folder
(`This conversation has no code folder.`), and `grep` for an empty query
(`Type something to search for.`); the IPC controller
([WorkspaceFileIpcHandlers](WorkspaceFileIpcHandlers.md)) turns a throw into
`{ success: false, error }`.

## Why

- Plain text is the default because that is what a person types into a search
  box; a regular expression is opt-in.
- ripgrep reads some patterns JavaScript cannot (an inline flag group such as
  `(?i)`). The match is then found by ripgrep but cannot be placed in the line
  here, so it comes back unmarked instead of failing the search.
