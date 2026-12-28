# BuilderChatHooks

`extensions/site-extensions/ui/BuilderChatHooks.js`

The builder mode's hooks on the chat page (the LLM tab). It may import nothing outside the add-on's `chatUi`
assets: the file is served as a plain module, not bundled.

- `new BuilderChatHooks(win)`: listens on the chat page's window for `luma-mode-changed` (which surface shows) and
  `luma-chat-tool` (a tool step of the open turn).
- `hooks()`: `{ id: 'site-extension-builder', onOpenConversation }`.

## Landing in the Code editor

"Edit code" marks the conversation's meta with `openCode: true`
([BuilderLauncher](../builder/BuilderLauncher.md)). When such a conversation opens, the hook takes the mark off
(`ctx.setMeta`), so opening it from the history later shows the chat, and calls `ctx.showCode()`, which switches
the tab to the Code editor over the conversation's folder.

## Following the model's saves

The Code editor follows the agent's `write_file` and `edit_file` steps, not an add-on's own tool. So when
`save_site_extension` finishes successfully while the Code editor is showing, the hook asks for the Code surface
again (`luma-switch-mode` with `code`): shown again for the conversation it already shows, the editor re-reads its
files from disk. Without this the editor would keep showing the code from before the model's save, and a save
from it would silently put that old code back.
