# ToolFenceStripper

`core/llm-server/chat/bridge/parsing/ToolFenceStripper.js`

Removes tool-call text from prose the user sees.

## Methods (all static)

- `stripDebris(text)`: drops ```tool fences, `<tool_call>` and `<function=...>`
  regions (closed or dangling), a DSML or Muse Glimmer `<atem:` block running
  to the end or the first characters of one (`INVOKE_MARKUP_TAIL`: `<`, `<｜DS`,
  `<atem`), a partial fence opener at the very end
  (```` ``` ````, ```` ```t ````, ```` ```to ````, ```` ```too ````) and trailing
  backticks/space, for commentary diverted to the thinking pane. The partial
  opener appears because IterationStream withholds the token that completes
  ```` ```tool ```` from the mirror, so a tokenizer that sends ```` ```t ```` then
  `ool` leaves ```` ```t ```` at the tail of the retracted text. Only the tail
  is touched: a quoted ```` ```ts ```` block or a word ending in `t` survives.
- `stripLeaked(text)`: `{ text, removed }`. Removes fenced blocks whose body
  starts with `{` and has `"tool"` and `"params"` keys (closed, or
  unterminated at the tail) and XML regions that carry `{` or `<parameter`.
  Ordinary code and prose about the format survive.
