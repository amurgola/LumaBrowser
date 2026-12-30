# FilesMcpTools

`core/files/FilesMcpTools.js`

The `files_*` MCP tools (source `core.files`), registered by [CoreMcpTools](../../app/browser/CoreMcpTools.md): how a
model looks at the files on this computer.

| Tool | Does |
|---|---|
| `files_list` | a folder's files and folders; with no path, the user's folders and the drives |
| `files_find` | finds by name under a folder (the user's home by default), full paths, best matches first |
| `files_info` | the kind, size and last change of one file or folder |
| `files_read` | a file's text in parts: plain text, code, PDF, Excel, CSV, TSV |
| `files_show` | opens a files tab on a folder, or on a file's folder with the file picked out |

Replies are plain text with one head line, not JSON ([FilesToolText](FilesToolText.md)). `files_list` prints at most 300
entries and says how many hidden ones it left out; `files_find` replies with 50 matches unless asked, at most 200.

**Safeguards**

- Every call is refused while `core.files.agentAccess` is off ([FilesSettings](FilesSettings.md)). This covers this
  computer's own chats and MCP clients alike (those call through `/api/mcp/call`).
- No tool changes, moves or deletes a file.
- Page tools are refused on a files tab ([TabManager](../browser/TabManager.md)), so the page's own buttons are not a
  way round the two points above.
- The tools never reach turns run for someone else: a paired client, the web app, the local API
  ([HostOnlyTools](../llm-server/chat/router/HostOnlyTools.md)).

## Methods

- `new FilesMcpTools({ service, settings, viewers })`, `handler()` -> `(toolName, args) => McpResult`.
- Statics: `SOURCE`, `TOOLS`, `ACCESS_OFF`, `LIST_CAP`, `FIND_DEFAULT`, `FIND_MAX`.
