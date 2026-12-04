# TitleGenerator

`core/llm-server/chat/router/TitleGenerator.js`

Asks a model for a short title from a conversation's first exchange and renames the conversation, keeping the agent's name in front of an agent conversation's title.

## Methods

- `new TitleGenerator({ chatStore, chooseModel, dispatch })`. `chooseModel(conversation)` returns the ref to ask or null (production: `TitleModelChoice#pick`, which never starts, switches or wakes a model).
- `generate(conversationId)`: the old renderer-driven rules. Skipped when the conversation is missing or is a mode conversation already named by its mode (not "New chat"); otherwise `retitle`.
- `retitle(conversation)` resolves `{ success: true, title }` or `{ success: false }`, whatever the current title (the caller, `ConversationAutoTitle`, already decided). Skipped when there is no user message or `chooseModel` returns null. The prompt quotes the first user and assistant messages (600 characters each); thinking is off (`ThinkingOff.resolve`, always), temperature 0.3, 30 s timeout, trace `{ conversationId, callType: 'title' }`. The reply is cleaned with `ConversationTitle.clean`, then `ConversationTitle.forAgent` puts the mode meta's `data.agentName` in front ("Researcher: Mortgage Rate Comparison"); any failure keeps the old title.

## Why

Housekeeping must never burn 30 seconds of reasoning, block the chat, or load a model. The agent name leads the title because the sidebar's mode tag only says "Chat with agent".
