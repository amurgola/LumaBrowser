# BuilderOpener

`extensions/site-extensions/ui/BuilderOpener.js`

Shows a site extension's builder chat.

- `new BuilderOpener(invoke)`.
- `start(input)`: asks main for the builder (`openBuilder`), then `show`.
- `show(result)`: `result` is what the launcher answered (also pushed by main for a click on the page's
  right-click item).
  - A failure is told to the user ("Could not start a site extension: ...") and nothing opens.
  - The conversation's tab is brought forward (`tabAPI.switch`): it is the one being worked on.
  - The chat opens in the AI Chat panel beside the page
    (`window.lumaAiChatPanel.showConversation(conversationId, { placeholder: 'Describe what to change on <site>' })`),
    so the user watches the page while they describe the change. With no model set up the panel opens Setup
    instead.
  - When there is no panel, or it refuses (a turn is running there) or fails, the chat tab takes it
    (`openInChatTab`).
