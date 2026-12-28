# chat-ui

`extensions/site-extensions/chat-ui.js`

Chat-page entry of the add-on, loaded by the LLM tab's chat-extension loader as a module script from
`/llm-ui/ext/site-extensions/`. Registers the builder mode's hooks
([BuilderChatHooks](ui/BuilderChatHooks.md)) with `window.LumaChatExt`.
