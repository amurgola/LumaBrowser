# DsmlToolCallParser

`core/llm-server/chat/bridge/parsing/DsmlToolCallParser.js`

Parses the invoke-block tool-call markup two families are trained on, when it
reaches the chat as text: DeepSeek's DSML and Muse Glimmer's `atem:` spelling of
the same block.

## Methods (all static)

- `hasOpener(content)`: a `<｜DSML｜ calls>`, `<｜DSML｜tool_calls>`,
  `<｜DSML｜function_calls>` or `<｜DSML｜invoke` tag, with or without the space
  after the bars, fullwidth (U+FF5C) or ASCII bar; or Muse Glimmer's
  `<atem:function_calls>` or `<atem:invoke`.
- `parseAll(content)`: every `invoke` in model order as `{ tool, params }`.
  An invoke cut before its closing tag still counts when it has at least one
  closed parameter, marked `__repaired`; one cut before any parameter is
  dropped (a bare name must re-prompt, not run with fabricated arguments).
  A lone `params` (or `arguments`) parameter whose value is an object is the
  whole argument set (`ARGUMENT_WRAPPERS`); beside other parameters the key
  stays one of the tool's own (`call_tool` has a `params`).
- `parseFirst(content)`: the first call or null.
- `parseParams(body)`: `{ values, count }` from the `parameter` tags.
  `string="true"` keeps the trimmed text; anything else goes through
  [XmlToolCallParser](XmlToolCallParser.md)`.coerceParam`, so numbers, booleans,
  null, arrays and objects arrive typed. Muse Glimmer's tags have no string
  mark, so its values all take that coercion: a result number written as `3`
  arrives as a number ([LookupRequest](../../web-tools/LookupRequest.md)
  reads it either way).
- `toolName(buf)`, `paramValue(buf, key, max)`: the sniffer's reads of a
  streaming buffer.
- `EARLY`: the streaming trigger, `<｜DS` (fullwidth bar), a complete `<|DSML|`
  (ASCII bar) or `<atem:`, used by [IterationStream](../turn/IterationStream.md) to collapse
  the reply into the pending card before any tag closes.
- `BAR`, `TAG` (what stands between `<` and a tag's name: the barred DSML or
  `atem:`), `OPEN`, `INVOKE`, `PARAM`.

## Why

DeepSeek V4 and V4.1 are trained on DSML and emit it whatever the system prompt
asks for; V4.1 names the block `calls` with a leading space in every tag
(`<｜DSML｜ invoke name="navigate">`), V4 `tool_calls`, V3.2 `function_calls`.
llama-server parses the markup into `tool_calls` only when the request
registered tools (the `deepseek4` family in
[ModelFamilyTable](../../../server/ModelFamilyTable.md) turns that on), so a
call on the text-fence path, or one the server failed to parse, arrived in the
chat as raw text and nothing ran (DeepSeek-V4.1-Flash, 2026-11-04). This parser
sits in [LooseToolCallParser](LooseToolCallParser.md)'s ladder after the XML
shapes, and [ToolCallSniffer](ToolCallSniffer.md) and
[OffFormatShape](OffFormatShape.md) know the shape as `dsml`.

Muse Glimmer writes a call as a message addressed to the tool whose body is
`<atem:function_calls>`, `<atem:invoke name="...">` and
`<atem:parameter name="...">` tags ("atem" is its maker's name backwards).
Basalt turns that message into a tool call only when the request registered
tools; the family ran on the text-fence route then, where the same message
arrives as reply text (it takes tools natively since, see
[ModelFamilyTable](../../../server/ModelFamilyTable.md), and this parser stays
for a block an engine leaves in the text). On 2026-12-20 a web chat on
`Muse-Glimmer-1.5-30B-NVFP4` made
four calls as bare `{"tool": ...}` JSON and then wrote the fifth in its own
markup, around the fence manual's key
(`<atem:parameter name="params">{"query": ...}</atem:parameter>`). No parser
knew the markup, so it was shown as the answer and the research stopped. The
markup differs from DSML only in the tag prefix and the missing string mark,
so this parser reads both, and the shape is counted as `atem`.
