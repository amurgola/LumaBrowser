# LiveTurnBroadcast

`core/network-sharing/host/conversations/LiveTurnBroadcast.js`

One host-backed web turn's stream while it runs: every chat.completions frame is remembered and sent to each
attached response.

## Methods

- `new LiveTurnBroadcast({ conversationId, assistantMessageId, owner, onFinished })`.
- `writer()`: the response-like sink a [ChatCompletionStream](../llm/ChatCompletionStream.md) writes to.
- `write(text)`, `attach(res)` (opens `res` as an event stream, sends every frame so far, then follows; false once
  finished or overflowed), `followerCount`, `finish()` (ends every follower, idempotent).

Past `MAX_BUFFER_CHARS` (8 MB) the buffer is dropped and a new follower is refused; it reads the stored reply once the
turn ends. Followers already attached keep getting frames.
