# WakeMode

`core/wake-word/WakeMode.js`

The hidden `wake` chat mode: the general assistant a "Hey Luma" session talks to. Registered in
[ChatModeRegistry](../llm-server/chat/ChatModeRegistry.md).

## Methods

- `new WakeMode({ screen, screenTool?, canSee?, canCapture?, registry? })`: `screen` is a
  [WakeScreenContext](WakeScreenContext.md), `screenTool` a [WakeScreenTool](WakeScreenTool.md), `canSee(modelRef)`
  whether the turn's model takes pictures, `canCapture()` whether the screen can be captured.
- `register()` registers `descriptor()` and returns the mode.
- `descriptor()`: id `wake`, label "Hey Luma", needs an LLM, `hidden` (the wake word starts these conversations,
  never the picker), `agent`, no choices.
- `buildTurn({ modelRef })` resolves `{ systemPrompt, turnPrompt, temperature: 0.3, agent: true, tools, modelRef }`
  from [WakePrompt](WakePrompt.md). A screen that cannot be read leaves `turnPrompt` null. `tools` holds
  `look_at_screen` only when there is a screen tool, the screen can be captured and the model can see; the prompt
  mentions the tool only then.

## Why

- No `allowedTools`: the user's own tool choices decide, as in a plain chat, connected services included.
- The screen goes in the turn prompt because it changes between turns, and the head of the request should not.
